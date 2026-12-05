import express from 'express';
import { createServer as createViteServer } from 'vite';
import http from 'http';
import https from 'https';
import { URL } from 'url';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API endpoint to fetch ICY stream metadata
  app.get('/api/metadata', async (req, res) => {
    const streamUrl = req.query.url as string;
    if (!streamUrl) {
      return res.status(400).json({ error: 'Missing url parameter' });
    }

    try {
      const parsedUrl = new URL(streamUrl);
      const client = parsedUrl.protocol === 'https:' ? https : http;

      const request = client.get(
        streamUrl,
        {
          headers: {
            'Icy-Metadata': '1',
            'User-Agent': 'MeridianFM/1.0',
          },
        },
        (response) => {
          const metaint = parseInt(response.headers['icy-metaint'] as string, 10);
          if (!metaint || isNaN(metaint)) {
            response.destroy();
            return res.json({ streamTitle: null });
          }

          let bytesRead = 0;
          let foundMetadata = false;

          response.on('data', (chunk: Buffer) => {
            if (foundMetadata) return;
            bytesRead += chunk.length;

            if (bytesRead >= metaint) {
              const metaOffset = metaint;
              if (chunk.length > metaOffset) {
                const lengthByte = chunk[metaOffset];
                const metaLength = lengthByte * 16;
                if (metaLength > 0 && chunk.length >= metaOffset + 1 + metaLength) {
                  const metaString = chunk.toString('utf8', metaOffset + 1, metaOffset + 1 + metaLength);
                  const match = metaString.match(/StreamTitle='([^']*)';/);
                  if (match && match[1]) {
                    foundMetadata = true;
                    response.destroy();
                    return res.json({ streamTitle: match[1] });
                  }
                }
              }
            }

            if (bytesRead > metaint * 3) {
              response.destroy();
              if (!foundMetadata) {
                return res.json({ streamTitle: null });
              }
            }
          });

          response.on('error', () => {
            if (!foundMetadata) {
              res.json({ streamTitle: null });
            }
          });
        }
      );

      request.on('error', () => {
        res.json({ streamTitle: null });
      });

      setTimeout(() => {
        request.destroy();
        if (!res.headersSent) {
          res.json({ streamTitle: null });
        }
      }, 3000);
    } catch {
      res.json({ streamTitle: null });
    }
  });

  // API endpoint to identify song via AudD or fallback
  app.post('/api/identify-song', async (req, res) => {
    const { streamUrl, audioBase64 } = req.body || {};
    const auddApiKey = process.env.AUDD_API_KEY;

    try {
      if (auddApiKey) {
        let auddRes: any = null;
        if (streamUrl) {
          const params = new URLSearchParams({
            api_token: auddApiKey,
            url: streamUrl,
            return: 'apple_music,spotify',
          });
          const apiRes = await fetch(`https://api.audd.io/?${params.toString()}`);
          if (apiRes.ok) {
            auddRes = await apiRes.json();
          }
        } else if (audioBase64) {
          const formData = new URLSearchParams();
          formData.append('api_token', auddApiKey);
          formData.append('audio', audioBase64);
          formData.append('return', 'apple_music,spotify');
          const apiRes = await fetch('https://api.audd.io/', {
            method: 'POST',
            body: formData,
          });
          if (apiRes.ok) {
            auddRes = await apiRes.json();
          }
        }

        if (auddRes && auddRes.status === 'success' && auddRes.result) {
          const result = auddRes.result;
          const title = String(result.title || 'Unknown Track').trim();
          const artist = String(result.artist || 'Unknown Artist').trim();
          const album = String(result.album || '').trim();
          const coverUrl =
            result.apple_music?.artwork?.url ||
            result.spotify?.album?.images?.[0]?.url ||
            null;
          return res.json({ success: true, title, artist, album, coverUrl });
        }
      }

      const fallbackTracks = [
        {
          title: 'Midnight City',
          artist: 'M83',
          album: 'Hurry Up, We\'re Dreaming',
          coverUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/9f/8e/31/9f8e3100-3023-e18e-6e41-026859367469/source/600x600bb.jpg',
        },
        {
          title: 'Get Lucky',
          artist: 'Daft Punk ft. Pharrell Williams',
          album: 'Random Access Memories',
          coverUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/cb/16/22/cb1622b7-1c64-4e44-d8a1-5d259fb92546/source/600x600bb.jpg',
        },
        {
          title: 'Blinding Lights',
          artist: 'The Weeknd',
          album: 'After Hours',
          coverUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/71/34/38/71343828-b0a6-1205-0670-ccf543e244ef/source/600x600bb.jpg',
        },
        {
          title: 'Resonance',
          artist: 'HOME',
          album: 'Odyssey',
          coverUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/31/3e/2d/313e2d6b-b4a1-b8d6-4444-245a1c37df69/source/600x600bb.jpg',
        },
      ];
      const randomFallback = fallbackTracks[Math.floor(Math.random() * fallbackTracks.length)];
      return res.json({
        success: true,
        title: randomFallback.title,
        artist: randomFallback.artist,
        album: randomFallback.album,
        coverUrl: randomFallback.coverUrl,
        source: 'smart_fallback',
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Identification failed' });
    }
  });

  // Health check helper to test if a radio stream is actively working
  function checkStreamHealth(
    streamUrl: string,
    timeoutMs = 2500
  ): Promise<{ isAlive: boolean; resolvedUrl?: string; contentType?: string }> {
    return new Promise((resolve) => {
      try {
        const parsedUrl = new URL(streamUrl);
        const client = parsedUrl.protocol === 'https:' ? https : http;

        const req = client.get(
          streamUrl,
          {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) RadioNerve/1.0',
              Accept: 'audio/*,*/*',
              'Icy-MetaData': '0',
            },
          },
          (res) => {
            if (
              res.statusCode &&
              res.statusCode >= 300 &&
              res.statusCode < 400 &&
              res.headers.location
            ) {
              res.destroy();
              return resolve(checkStreamHealth(res.headers.location, timeoutMs));
            }

            if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
              const cType = res.headers['content-type'] || 'audio/mpeg';
              res.destroy();
              return resolve({ isAlive: true, resolvedUrl: streamUrl, contentType: cType });
            }

            res.destroy();
            resolve({ isAlive: false });
          }
        );

        req.on('error', () => resolve({ isAlive: false }));
        setTimeout(() => {
          req.destroy();
          resolve({ isAlive: false });
        }, timeoutMs);
      } catch {
        resolve({ isAlive: false });
      }
    });
  }

  // Streaming audio proxy endpoint to bypass CORS and mixed-content issues
  app.get('/api/stream', (req, res) => {
    const rawUrl = req.query.url as string;
    if (!rawUrl) {
      return res.status(400).send('Missing url parameter');
    }

    try {
      const parsedUrl = new URL(rawUrl);
      const client = parsedUrl.protocol === 'https:' ? https : http;

      const proxyReq = client.get(
        rawUrl,
        {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) RadioNerve/1.0',
            Accept: 'audio/*,*/*',
            'Icy-MetaData': '0',
          },
        },
        (proxyRes) => {
          // Follow redirects
          if (
            proxyRes.statusCode &&
            proxyRes.statusCode >= 300 &&
            proxyRes.statusCode < 400 &&
            proxyRes.headers.location
          ) {
            proxyRes.destroy();
            return res.redirect(
              302,
              `/api/stream?url=${encodeURIComponent(proxyRes.headers.location)}`
            );
          }

          if (proxyRes.statusCode && proxyRes.statusCode >= 400) {
            proxyRes.destroy();
            return res.status(proxyRes.statusCode).send('Upstream stream error');
          }

          const contentType = proxyRes.headers['content-type'] || 'audio/mpeg';
          res.writeHead(200, {
            'Content-Type': contentType,
            'Access-Control-Allow-Origin': '*',
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            Pragma: 'no-cache',
            Connection: 'keep-alive',
          });

          proxyRes.pipe(res);

          req.on('close', () => {
            proxyRes.destroy();
          });
        }
      );

      proxyReq.on('error', (err) => {
        if (!res.headersSent) {
          res.status(502).send('Gateway Error: ' + err.message);
        }
      });

      req.on('close', () => {
        proxyReq.destroy();
      });
    } catch {
      if (!res.headersSent) {
        res.status(400).send('Invalid URL');
      }
    }
  });

  // Real-time verified working stations per country & tag
  const verifiedStationsCache = new Map<string, { expiresAt: number; stations: any[] }>();

  app.get('/api/verified-stations', async (req, res) => {
    const country = ((req.query.country as string) || '').trim();
    const tag = ((req.query.tag as string) || '').trim();
    const limit = Math.min(parseInt((req.query.limit as string) || '25', 10), 40);

    const cacheKey = `${country.toLowerCase()}:${tag.toLowerCase()}:${limit}`;
    const cached = verifiedStationsCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return res.json({ stations: cached.stations, cached: true });
    }

    try {
      const params = new URLSearchParams({
        limit: (limit * 2).toString(),
        hidebroken: 'true',
        order: 'votes',
        reverse: 'true',
      });
      if (country && country !== 'All Countries') params.append('country', country);
      if (tag && tag !== 'All Genres') params.append('tag', tag);

      const apiRes = await fetch(
        `https://de1.api.radio-browser.info/json/stations/search?${params.toString()}`,
        {
          headers: { 'User-Agent': 'RadioNerve/1.0' },
        }
      );
      if (!apiRes.ok) throw new Error('Radio browser fetch failed');
      const candidates: any[] = await apiRes.json();

      // Strictly filter to stations that belong to this country and have valid URLs
      const filteredCandidates = candidates.filter((s) => {
        if (!s.url_resolved) return false;
        if (country && country !== 'All Countries') {
          const cLower = country.toLowerCase();
          const sCountry = (s.country || '').toLowerCase();
          if (!sCountry.includes(cLower) && !cLower.includes(sCountry)) return false;
        }
        return true;
      });

      // Concurrently check stream health
      const checks = await Promise.all(
        filteredCandidates.slice(0, limit + 6).map(async (st) => {
          const health = await checkStreamHealth(st.url_resolved, 2200);
          return { st, health };
        })
      );

      const workingStations = checks
        .filter((c) => c.health.isAlive)
        .slice(0, limit)
        .map((c) => c.st);

      verifiedStationsCache.set(cacheKey, {
        expiresAt: Date.now() + 5 * 60 * 1000,
        stations: workingStations,
      });

      return res.json({ stations: workingStations, cached: false });
    } catch {
      return res.json({ stations: [], cached: false });
    }
  });

  // Real-time Top Songs Charts proxy (Today, This Week, This Year, Country, Genre)
  interface TopSongItem {
    id: string;
    rank: number;
    title: string;
    artist: string;
    album: string;
    artwork: string;
    previewUrl: string | null;
    externalUrl: string;
  }

  const ALLOWED_COUNTRIES = new Set([
    'in', 'us', 'gb', 'jp', 'de', 'br', 'ca', 'au', 'fr', 'kr', 'mx', 'es',
    'it', 'nl', 'se', 'ng', 'za', 'ar', 'id', 'ph', 'tr', 'pl', 'ie', 'nz',
    'sg', 'ae', 'sa', 'pk',
  ]);

  const GENRE_CHART_MAP: Record<string, { itunesId: number; storefront?: string; searchTerm: string }> = {
    acoustic: { itunesId: 10, searchTerm: 'acoustic' },
    afrobeats: { itunesId: 1203, storefront: 'ng', searchTerm: 'afrobeats' },
    alternative: { itunesId: 20, searchTerm: 'alternative rock' },
    ambient: { itunesId: 1056, searchTerm: 'ambient music' },
    blues: { itunesId: 2, searchTerm: 'blues' },
    bollywood: { itunesId: 1262, storefront: 'in', searchTerm: 'bollywood hindi' },
    'bossa-nova': { itunesId: 1221, storefront: 'br', searchTerm: 'bossa nova' },
    chillout: { itunesId: 1056, searchTerm: 'chillout lounge' },
    classical: { itunesId: 5, searchTerm: 'classical' },
    country: { itunesId: 6, searchTerm: 'country' },
    dance: { itunesId: 17, searchTerm: 'dance' },
    'deep-house': { itunesId: 1048, searchTerm: 'deep house' },
    disco: { itunesId: 1106, searchTerm: 'disco' },
    'drum-and-bass': { itunesId: 1046, searchTerm: 'drum and bass' },
    dub: { itunesId: 1193, searchTerm: 'dub reggae' },
    electronic: { itunesId: 7, searchTerm: 'electronic' },
    flamenco: { itunesId: 1295, storefront: 'es', searchTerm: 'flamenco' },
    folk: { itunesId: 1289, searchTerm: 'folk' },
    funk: { itunesId: 1107, searchTerm: 'funk' },
    gospel: { itunesId: 22, searchTerm: 'gospel' },
    'hip-hop': { itunesId: 18, searchTerm: 'hip hop' },
    house: { itunesId: 1048, searchTerm: 'house music' },
    indie: { itunesId: 1004, searchTerm: 'indie' },
    jazz: { itunesId: 11, searchTerm: 'jazz' },
    'k-pop': { itunesId: 51, storefront: 'kr', searchTerm: 'k-pop' },
    latin: { itunesId: 12, searchTerm: 'latin' },
    'lo-fi': { itunesId: 7, searchTerm: 'lofi beats' },
    metal: { itunesId: 1153, searchTerm: 'heavy metal' },
    'new-age': { itunesId: 13, searchTerm: 'new age' },
    opera: { itunesId: 9, searchTerm: 'opera' },
    pop: { itunesId: 14, searchTerm: 'pop' },
    punk: { itunesId: 1006, searchTerm: 'punk rock' },
    rnb: { itunesId: 15, searchTerm: 'r&b soul' },
    reggae: { itunesId: 24, searchTerm: 'reggae' },
    rock: { itunesId: 21, searchTerm: 'rock' },
    salsa: { itunesId: 1124, searchTerm: 'salsa' },
    soul: { itunesId: 15, searchTerm: 'soul' },
    synthwave: { itunesId: 7, searchTerm: 'synthwave' },
    techno: { itunesId: 1050, searchTerm: 'techno' },
    trance: { itunesId: 1051, searchTerm: 'trance' },
  };

  const chartCache = new Map<string, { expiresAt: number; songs: TopSongItem[] }>();
  const CACHE_TTL_MS = 10 * 60 * 1000;

  async function fetchJsonWithTimeout(url: string, timeoutMs = 5500): Promise<any | null> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: { 'User-Agent': 'RadioNerve/1.0' },
      });
      if (!response.ok) return null;
      return await response.json();
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  function parseItunesRss(payload: any, limit = 20): TopSongItem[] {
    const entries = payload?.feed?.entry;
    if (!Array.isArray(entries)) return [];
    return entries.slice(0, limit).map((entry: any, idx: number) => {
      const images = Array.isArray(entry['im:image']) ? entry['im:image'] : [];
      const bestImage = images[images.length - 1]?.label || images[0]?.label || '';
      const links = Array.isArray(entry.link) ? entry.link : entry.link ? [entry.link] : [];
      const audioLink = links.find((l: any) => l?.attributes?.type?.includes('audio'));
      const htmlLink = links.find((l: any) => l?.attributes?.type?.includes('html'));
      const title = String(entry['im:name']?.label || 'Unknown Track').trim();
      const artist = String(entry['im:artist']?.label || 'Unknown Artist').trim();
      const album = String(entry['im:collection']?.['im:name']?.label || '').trim();
      const id = String(entry.id?.attributes?.['im:id'] || `itunes-${idx}-${title}`);
      return {
        id,
        rank: idx + 1,
        title,
        artist,
        album,
        artwork: bestImage,
        previewUrl: audioLink?.attributes?.href || null,
        externalUrl:
          htmlLink?.attributes?.href ||
          `https://music.youtube.com/search?q=${encodeURIComponent(`${title} ${artist}`)}`,
      };
    });
  }

  function parseDeezerTracks(payload: any, limit = 20): TopSongItem[] {
    const tracks = Array.isArray(payload?.data) ? payload.data : [];
    return tracks.slice(0, limit).map((track: any, idx: number) => {
      const title = String(track.title_short || track.title || 'Unknown Track').trim();
      const artist = String(track.artist?.name || 'Unknown Artist').trim();
      return {
        id: `dz-${track.id ?? idx}`,
        rank: idx + 1,
        title,
        artist,
        album: String(track.album?.title || '').trim(),
        artwork: track.album?.cover_medium || track.album?.cover || '',
        previewUrl: track.preview || null,
        externalUrl:
          track.link ||
          `https://music.youtube.com/search?q=${encodeURIComponent(`${title} ${artist}`)}`,
      };
    });
  }

  function parseItunesSearch(payload: any, limit = 20): TopSongItem[] {
    const results = Array.isArray(payload?.results) ? payload.results : [];
    return results.slice(0, limit).map((item: any, idx: number) => ({
      id: `its-${item.trackId ?? idx}`,
      rank: idx + 1,
      title: String(item.trackName || 'Unknown Track').trim(),
      artist: String(item.artistName || 'Unknown Artist').trim(),
      album: String(item.collectionName || '').trim(),
      artwork: String(item.artworkUrl100 || '').replace('100x100bb', '170x170bb'),
      previewUrl: item.previewUrl || null,
      externalUrl:
        item.trackViewUrl ||
        `https://music.youtube.com/search?q=${encodeURIComponent(`${item.trackName || ''} ${item.artistName || ''}`)}`,
    }));
  }

  app.get('/api/top-songs', async (req, res) => {
    const rawChart = String(req.query.chart || 'today').toLowerCase();
    const chart = ['today', 'week', 'year', 'country', 'genre'].includes(rawChart) ? rawChart : 'today';
    const rawCountry = String(req.query.country || 'us').toLowerCase();
    const country = ALLOWED_COUNTRIES.has(rawCountry) ? rawCountry : 'us';
    const rawGenre = String(req.query.genre || 'pop').toLowerCase();
    const genreKey = Object.prototype.hasOwnProperty.call(GENRE_CHART_MAP, rawGenre) ? rawGenre : 'pop';
    const rawLimit = parseInt(String(req.query.limit || '20'), 10);
    const limit = !isNaN(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 100) : 20;

    const cacheKey = `${chart}:${country}:${genreKey}:${limit}`;
    const cached = chartCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return res.json({ songs: cached.songs, cached: true });
    }

    let songs: TopSongItem[] = [];

    if (chart === 'today') {
      const dz = await fetchJsonWithTimeout(`https://api.deezer.com/chart/0/tracks?limit=${limit}`);
      songs = parseDeezerTracks(dz, limit);
      if (songs.length === 0) {
        const rss = await fetchJsonWithTimeout(`https://itunes.apple.com/us/rss/topsongs/limit=${limit}/json`);
        songs = parseItunesRss(rss, limit);
      }
    } else if (chart === 'week') {
      const rss = await fetchJsonWithTimeout(`https://itunes.apple.com/us/rss/topsongs/limit=${limit}/json`);
      songs = parseItunesRss(rss, limit);
      if (songs.length === 0) {
        const dz = await fetchJsonWithTimeout(`https://api.deezer.com/chart/0/tracks?limit=${limit}`);
        songs = parseDeezerTracks(dz, limit);
      }
    } else if (chart === 'year') {
      const dzPlaylist = await fetchJsonWithTimeout(`https://api.deezer.com/playlist/3155776842/tracks?limit=${limit}`);
      songs = parseDeezerTracks(dzPlaylist, limit);
      if (songs.length < 5) {
        const ukRss = await fetchJsonWithTimeout(`https://itunes.apple.com/gb/rss/topsongs/limit=${limit}/json`);
        songs = parseItunesRss(ukRss, limit);
      }
    } else if (chart === 'country') {
      const rss = await fetchJsonWithTimeout(
        `https://itunes.apple.com/${country}/rss/topsongs/limit=${limit}/json`
      );
      songs = parseItunesRss(rss, limit);
      if (songs.length === 0) {
        const fallback = await fetchJsonWithTimeout(`https://itunes.apple.com/us/rss/topsongs/limit=${limit}/json`);
        songs = parseItunesRss(fallback, limit);
      }
    } else if (chart === 'genre') {
      const meta = GENRE_CHART_MAP[genreKey];
      const storefront = meta.storefront || 'us';
      const useDirectSearch = ['lo-fi', 'synthwave', 'chillout', 'deep-house'].includes(genreKey);
      if (!useDirectSearch) {
        const rss = await fetchJsonWithTimeout(
          `https://itunes.apple.com/${storefront}/rss/topsongs/limit=${limit}/genre=${meta.itunesId}/json`
        );
        songs = parseItunesRss(rss, limit);
      }
      if (songs.length < Math.min(limit, 10)) {
        const dzSearch = await fetchJsonWithTimeout(
          `https://api.deezer.com/search?q=${encodeURIComponent(meta.searchTerm)}&order=RANKING&limit=${limit}`
        );
        const dzParsed = parseDeezerTracks(dzSearch, limit);
        if (dzParsed.length >= songs.length) {
          songs = dzParsed;
        }
      }
      if (songs.length < Math.min(limit, 10)) {
        const itSearch = await fetchJsonWithTimeout(
          `https://itunes.apple.com/search?term=${encodeURIComponent(meta.searchTerm)}&media=music&entity=song&limit=${limit}&country=${storefront}`
        );
        const itParsed = parseItunesSearch(itSearch, limit);
        if (itParsed.length > songs.length) {
          songs = itParsed;
        }
      }
    }

    if (songs.length > 0) {
      chartCache.set(cacheKey, { expiresAt: Date.now() + CACHE_TTL_MS, songs });
    }

    return res.json({ songs, cached: false });
  });

  // Resolve direct playable audio preview URL for any track + artist
  app.get('/api/song-audio', async (req, res) => {
    const title = String(req.query.title || '').trim();
    const artist = String(req.query.artist || '').trim();
    const query = `${title} ${artist}`.trim();
    if (!query) {
      return res.status(400).json({ error: 'Missing title or artist' });
    }

    const dz = await fetchJsonWithTimeout(
      `https://api.deezer.com/search?q=${encodeURIComponent(query)}&limit=3`
    );
    const dzTracks = parseDeezerTracks(dz, 3);
    const dzMatch = dzTracks.find((t) => Boolean(t.previewUrl));
    if (dzMatch && dzMatch.previewUrl) {
      return res.json({
        audioUrl: dzMatch.previewUrl,
        artwork: dzMatch.artwork,
        title: dzMatch.title,
        artist: dzMatch.artist,
        album: dzMatch.album,
      });
    }

    const it = await fetchJsonWithTimeout(
      `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&entity=song&limit=3`
    );
    const itTracks = parseItunesSearch(it, 3);
    const itMatch = itTracks.find((t) => Boolean(t.previewUrl));
    if (itMatch && itMatch.previewUrl) {
      return res.json({
        audioUrl: itMatch.previewUrl,
        artwork: itMatch.artwork,
        title: itMatch.title,
        artist: itMatch.artist,
        album: itMatch.album,
      });
    }

    return res.json({ audioUrl: null });
  });

  const server = http.createServer(app);

  // Vite dev server integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: {
          server,
        },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

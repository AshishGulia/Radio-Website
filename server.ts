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

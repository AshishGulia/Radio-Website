import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Globe,
  LogIn,
  LogOut,
  User,
  Zap,
  Sun,
  Moon,
  UserPlus,
  Bookmark,
  X,
} from 'lucide-react';
import { radioEngine } from './audio/radioEngine';
import { WorldWaveSiphonBackdrop } from './components/WorldWaveSiphonBackdrop';
import { RadioSwitcherContainer } from './components/RadioSwitcherContainer';
import { ChannelPlayerSegment, type SavedPlaylistSong } from './components/ChannelPlayerSegment';
import { ResilientImage } from './components/ResilientImage';
import { GlobeGenreExplorer } from './components/GlobeGenreExplorer';
import { StableGlobeMap } from './components/StableGlobeMap';
import { SubtleBackgroundWaves } from './components/SubtleBackgroundWaves';
import { GlobeLeftGenreColumn, GlobeRightCountryColumn } from './components/GlobeSideColumns';
import { LegalPages } from './components/LegalPages';
import { TopSongs100Modal } from './components/TopSongs100Modal';
import { type TopSongEntry } from './components/TopSongsSidebar';
import { AdSlot } from './components/AdSlot';
import {
  COUNTRY_COORDINATES,
  RADIO_STATIONS,
  WORLD_COUNTRIES,
  cleanCountryName,
  fetchRadioBrowserStations,
  type RadioStation,
} from './data/stations';
import { CENTRALIZED_CHANNELS, channelToRadioStation } from './data/channels';

const QUICK_GENRES = ['Ambient', 'Jazz', 'Synthwave', 'Electronic', 'Classical', 'Pop', 'Rock', 'Dub'];
const QUICK_COUNTRIES = ['Japan', 'United Kingdom', 'United States', 'Germany', 'Brazil', 'France', 'India', 'Canada'];

const AD_TALK_KEYWORDS = [
  'commercial',
  'advert',
  'promo',
  'news',
  'podcast',
  'talk',
  'jingle',
  'station id',
  'weather',
  'traffic',
  'sponsor',
  'interview',
  'show',
  'host',
];

const INITIAL_STATIONS: RadioStation[] = [
  ...RADIO_STATIONS,
  ...CENTRALIZED_CHANNELS.map((ch, idx) => channelToRadioStation(ch, idx + 2)),
];

const VERIFIED_FALLBACK_STREAMS: Array<{ keywords: string[]; url: string }> = [
  { keywords: ['synth', 'cyber', 'retro', 'vapor', 'out'], url: 'https://stream.nightride.fm/nightride.m4a' },
  { keywords: ['ambient', 'drone', 'space', 'sleep', 'meditation'], url: 'https://ice2.somafm.com/dronezone-128-mp3' },
  { keywords: ['chill', 'lofi', 'downtempo', 'lounge', 'trip'], url: 'https://ice2.somafm.com/groovesalad-128-mp3' },
  { keywords: ['jazz', 'bossa', 'swing', 'bebop', 'blues', 'soul', 'funk'], url: 'https://ice2.somafm.com/sonicuniverse-128-mp3' },
  { keywords: ['indie', 'alt', 'folk', 'acoustic'], url: 'https://ice2.somafm.com/indiepop-128-mp3' },
  { keywords: ['dance', 'house', 'techno', 'edm', 'club', 'trance', 'disco'], url: 'https://dancewave.online/dance.mp3' },
  { keywords: ['rock', 'metal', 'punk', 'classic', 'pop'], url: 'https://stream.radioparadise.com/rock-128' },
  { keywords: ['dub', 'reggae', 'world', 'global', 'afro', 'latin', 'bollywood'], url: 'https://stream.radioparadise.com/global-128' },
];

function getVerifiedFallbackStream(station: RadioStation): string {
  const haystack = `${station.genre || ''} ${station.tags || ''} ${station.name || ''}`.toLowerCase();
  for (const item of VERIFIED_FALLBACK_STREAMS) {
    if (item.keywords.some((kw) => haystack.includes(kw))) {
      return item.url;
    }
  }
  return 'https://stream.radioparadise.com/aac-128';
}

export default function App() {
  const [stations, setStations] = useState<RadioStation[]>(INITIAL_STATIONS);
  const [activeStationQueue, setActiveStationQueue] = useState<RadioStation[]>(INITIAL_STATIONS);
  const [activeStation, setActiveStation] = useState<RadioStation>(RADIO_STATIONS[0]);
  const [playbackMode, setPlaybackMode] = useState<'station' | 'song'>('station');
  const [activeTopSong, setActiveTopSong] = useState<TopSongEntry | null>(null);
  const [activeSongQueue, setActiveSongQueue] = useState<TopSongEntry[]>([]);
  const [hiddenYoutubeId, setHiddenYoutubeId] = useState<string | null>(null);
  const [fallbackBlockedIds, setFallbackBlockedIds] = useState<Record<string, boolean>>({});
  const [activeStreamUrl, setActiveStreamUrl] = useState<string>(RADIO_STATIONS[0].url_resolved);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.72);
  const [designIndex, setDesignIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [vinylCrackle, setVinylCrackle] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem('radionerve_saved_channels_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage error
    }
    return ['tokyo-shibuya', 'london-hackney'];
  });
  const [savedStationsMap, setSavedStationsMap] = useState<Record<string, RadioStation>>(() => {
    const initial: Record<string, RadioStation> = {};
    INITIAL_STATIONS.forEach((st) => {
      initial[st.id] = st;
    });
    return initial;
  });
  const [savedPlaylist, setSavedPlaylist] = useState<SavedPlaylistSong[]>(() => {
    try {
      const saved = window.localStorage.getItem('radionerve_saved_playlist_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage error
    }
    return [];
  });
  const [showOnlyFavorites] = useState(false);
  
  const [dedications, setDedications] = useState<Array<{ id: string; author: string; message: string; station: string; time: string }>>([
    { id: '1', author: 'Elena K.', message: 'Late night Tokyo synth waves and coffee. Pure peace.', station: 'Shibuya Midnight FM', time: '5m ago' },
    { id: '2', author: 'Liam S.', message: 'Hackney dubplates sounding incredible tonight.', station: 'Hackney Wick Radio', time: '14m ago' },
    { id: '3', author: 'Amina M.', message: 'Marine Drive dusk vibes from Nairobi.', station: 'Marine Drive Dusk', time: '32m ago' }
  ]);
  const [authorInput, setAuthorInput] = useState('');
  const [messageInput, setMessageInput] = useState('');

  // Quick filter state for live tuner & globe
  const [genreFilter, setGenreFilter] = useState('All Genres');
  const [countryFilter, setCountryFilter] = useState('All Countries');

  const [quickGenres, setQuickGenres] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem('radionerve_quick_genres_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return ['Ambient', 'Jazz', 'Synthwave', 'Electronic', 'Classical', 'Pop', 'Rock', 'Dub'];
  });
  const [quickCountries, setQuickCountries] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem('radionerve_quick_countries_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return ['Japan', 'United Kingdom', 'United States', 'Germany', 'Brazil', 'France', 'India', 'Canada'];
  });
  const [showEditQuickButtons, setShowEditQuickButtons] = useState(false);
  const [newQuickGenreInput, setNewQuickGenreInput] = useState('');
  const [newQuickCountryInput, setNewQuickCountryInput] = useState('');
  const [showMyDen, setShowMyDen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem('radionerve_quick_genres_v1', JSON.stringify(quickGenres));
    } catch {}
  }, [quickGenres]);

  useEffect(() => {
    try {
      window.localStorage.setItem('radionerve_quick_countries_v1', JSON.stringify(quickCountries));
    } catch {}
  }, [quickCountries]);



  // Globe Side Columns State
  const [selectedGlobeGenre, setSelectedGlobeGenre] = useState<string | null>(null);
  const [selectedGlobeCountry, setSelectedGlobeCountry] = useState<string | null>(null);
  const [showCenterGenreModal, setShowCenterGenreModal] = useState(false);
  const [hoveredCoord, setHoveredCoord] = useState<[number, number] | null>(null);

  const handleSelectGlobeCountry = (country: string | null) => {
    setSelectedGlobeCountry(country);
    if (country) {
      setShowCenterGenreModal(true);
    } else {
      setShowCenterGenreModal(false);
    }
  };

  // Live Stream & Lyrics State
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const bgVideoRef = useRef<HTMLVideoElement | null>(null);
  const [bgVideoSrc, setBgVideoSrc] = useState('/assets/aistudio/hero_fast_43d5e82a.mp4');
  const [showSignInPrompt, setShowSignInPrompt] = useState(false);
  const [signInName, setSignInName] = useState('');
  const [signInEmail, setSignInEmail] = useState('');
  const [listenerProfile, setListenerProfile] = useState<{ name: string; email: string } | null>(() => {
    try {
      const saved = window.localStorage.getItem('radionerve_listener_profile_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed.name === 'string' && parsed.name.trim()) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage error
    }
    return null;
  });
  const [audioError, setAudioError] = useState<string | null>(null);
  const [streamTitle, setStreamTitle] = useState<string | null>(null);
  const [isLiveSong, setIsLiveSong] = useState(false);
  const [detectedArtist, setDetectedArtist] = useState('');
  const [detectedTrack, setDetectedTrack] = useState('');
  const [lyrics, setLyrics] = useState('');
  const [isLoadingLyrics, setIsLoadingLyrics] = useState(false);

  // Theme & Compliance / Top 100 Modal state
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('radionerve_theme_v1');
      return saved !== null ? saved === 'dark' : true;
    } catch {
      return true;
    }
  });
  const [activeLegalPage, setActiveLegalPage] = useState<null | 'privacy' | 'terms' | 'about' | 'contact'>(null);
  const [showTop100Modal, setShowTop100Modal] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
    try {
      window.localStorage.setItem('radionerve_theme_v1', isDarkMode ? 'dark' : 'light');
    } catch {}
  }, [isDarkMode]);

  // Smooth scroll-linked gradual lightening for Light Mode background wallpaper
  useEffect(() => {
    let rafId = 0;
    const updateScrollLighten = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      const maxScroll = Math.max(
        1,
        Math.min(1800, document.documentElement.scrollHeight - window.innerHeight)
      );
      const progress = Math.max(0, Math.min(1, scrollY / maxScroll));
      document.documentElement.style.setProperty('--scroll-lighten', progress.toFixed(3));
    };

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateScrollLighten);
    };

    updateScrollLighten();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Dynamic genres and countries
  const allGenres = useMemo(() => {
    const counts: Record<string, number> = {};
    stations.forEach((s) => {
      if (s.tags) {
        s.tags.split(',').forEach((t) => {
          const trimmed = t.trim();
          if (trimmed) {
            const formatted = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
            counts[formatted] = (counts[formatted] || 0) + 1;
          }
        });
      }
    });
    const sorted = Object.entries(counts)
      .filter(([g, count]) => count >= 2 && g.toLowerCase() !== '90-e' && g.toLowerCase() !== '90s')
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([g]) => g);
    return ['All Genres', ...sorted];
  }, [stations]);

  const allCountries = useMemo(() => {
    const set = new Set<string>(WORLD_COUNTRIES);
    stations.forEach((s) => {
      if (s.country) set.add(cleanCountryName(s.country));
    });
    const sorted = Array.from(set).sort((a, b) => a.localeCompare(b));
    return ['All Countries', ...sorted];
  }, [stations]);

  // Initial load & filter changes from Radio-Browser API
  useEffect(() => {
    let isMounted = true;
    fetchRadioBrowserStations({
      limit: 50,
      offset: 0,
      country: countryFilter,
      tag: genreFilter,
    }).then((fetched) => {
      if (!isMounted) return;
      if (fetched.length > 0) {
        const seen = new Set<string>();
        const combined: RadioStation[] = [];
        fetched.forEach((st) => {
          if (!seen.has(st.id) && !seen.has(st.url_resolved)) {
            seen.add(st.id);
            seen.add(st.url_resolved);
            combined.push(st);
          }
        });
        INITIAL_STATIONS.forEach((st) => {
          const matchC = countryFilter === 'All Countries' || st.country.toLowerCase() === countryFilter.toLowerCase();
          const matchG = genreFilter === 'All Genres' || st.genre.toLowerCase().includes(genreFilter.toLowerCase());
          if (matchC && matchG && !seen.has(st.id) && !seen.has(st.url_resolved)) {
            seen.add(st.id);
            seen.add(st.url_resolved);
            combined.push(st);
          }
        });
        setStations(combined);
        setActiveStationQueue(combined);
      } else {
        const filtered = INITIAL_STATIONS.filter((st) => {
          const matchC = countryFilter === 'All Countries' || st.country.toLowerCase() === countryFilter.toLowerCase();
          const matchG = genreFilter === 'All Genres' || st.genre.toLowerCase().includes(genreFilter.toLowerCase());
          return matchC && matchG;
        });
        const list = filtered.length > 0 ? filtered : INITIAL_STATIONS;
        setStations(list);
        setActiveStationQueue(list);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [countryFilter, genreFilter]);

  const fetchLiveLyrics = useCallback(async (artist: string, track: string) => {
    setIsLoadingLyrics(true);
    setLyrics('');
    try {
      const res = await fetch(`https://lrclib.net/api/get?artist_name=${encodeURIComponent(artist)}&track_name=${encodeURIComponent(track)}`);
      if (res.ok) {
        const data = await res.json();
        if (data && data.plainLyrics) {
          setLyrics(data.plainLyrics);
          setIsLoadingLyrics(false);
          return;
        }
      }
      const searchRes = await fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(`${artist} ${track}`)}`);
      if (searchRes.ok) {
        const results = await searchRes.json();
        if (Array.isArray(results) && results.length > 0 && results[0].plainLyrics) {
          setLyrics(results[0].plainLyrics);
          setIsLoadingLyrics(false);
          return;
        }
      }
      setLyrics('');
    } catch {
      setLyrics('');
    } finally {
      setIsLoadingLyrics(false);
    }
  }, []);

  // Unified Master HTML5 Audio playback handling (Station Streams + Top Songs / Charts / Saved Playlist)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    let cancelled = false;

    if (!isPlaying) {
      audio.pause();
      audio.src = '';
      setHiddenYoutubeId(null);
      return;
    }

    if (playbackMode === 'song' && activeTopSong) {
      setAudioError(null);
      const directSrc = activeTopSong.audioUrl || activeTopSong.previewUrl;

      const playSongStream = async () => {
        let resolvedUrl = directSrc || null;
        if (!resolvedUrl) {
          try {
            const res = await fetch(
              `/api/song-audio?title=${encodeURIComponent(activeTopSong.title)}&artist=${encodeURIComponent(activeTopSong.artist)}`
            );
            if (res.ok) {
              const data = await res.json();
              if (data && data.audioUrl) {
                resolvedUrl = data.audioUrl;
              }
            }
          } catch {
            // Ignore network error
          }
        }

        if (cancelled) return;

        if (resolvedUrl) {
          setHiddenYoutubeId(null);
          audio.onended = () => {
            if (activeSongQueue.length > 1) {
              const idx = activeSongQueue.findIndex((s) => s.id === activeTopSong.id);
              const nextIdx = (idx + 1) % activeSongQueue.length;
              const nextSong = activeSongQueue[nextIdx];
              if (nextSong) {
                setActiveTopSong(nextSong);
                setDetectedArtist(nextSong.artist);
                setDetectedTrack(nextSong.title);
                setStreamTitle(`${nextSong.artist} - ${nextSong.title}`);
                setIsLiveSong(true);
                fetchLiveLyrics(nextSong.artist, nextSong.title);
                return;
              }
            }
            setIsPlaying(false);
            radioEngine.stop();
          };
          audio.onerror = () => {
            if (activeTopSong.youtubeId) {
              audio.pause();
              audio.src = '';
              setHiddenYoutubeId(activeTopSong.youtubeId);
            } else {
              setFallbackBlockedIds((prev) => ({ ...prev, [activeTopSong.id]: true }));
              setIsPlaying(false);
            }
          };
          audio.src = resolvedUrl;
          audio.play().catch(() => {
            if (cancelled) return;
            if (activeTopSong.youtubeId) {
              audio.pause();
              audio.src = '';
              setHiddenYoutubeId(activeTopSong.youtubeId);
            } else {
              setFallbackBlockedIds((prev) => ({ ...prev, [activeTopSong.id]: true }));
              setIsPlaying(false);
            }
          });
        } else if (activeTopSong.youtubeId) {
          audio.pause();
          audio.src = '';
          setHiddenYoutubeId(activeTopSong.youtubeId);
        } else {
          setFallbackBlockedIds((prev) => ({ ...prev, [activeTopSong.id]: true }));
          setIsPlaying(false);
        }
      };

      playSongStream();
      return () => {
        cancelled = true;
      };
    }

    // Station playback mode with proxy + verified genre stream fallback so every channel plays live audio
    setHiddenYoutubeId(null);
    audio.onended = null;

    if (activeStation.url_resolved) {
      setAudioError(null);
      const rawUrl = activeStation.url_resolved;
      const fallbackGenreStream = getVerifiedFallbackStream(activeStation);
      const isHttpsDirect = rawUrl.startsWith('https://');
      const primarySrc = isHttpsDirect
        ? rawUrl
        : `/api/stream?url=${encodeURIComponent(rawUrl)}`;
      const proxySrc = `/api/stream?url=${encodeURIComponent(rawUrl)}`;

      let triedProxy = !isHttpsDirect;
      let triedVerifiedFallback = false;

      const tryNextFallback = () => {
        if (cancelled) return;
        if (!triedProxy && rawUrl) {
          triedProxy = true;
          setActiveStreamUrl(rawUrl);
          audio.src = proxySrc;
          audio.play().catch(tryNextFallback);
        } else if (!triedVerifiedFallback) {
          triedVerifiedFallback = true;
          setActiveStreamUrl(fallbackGenreStream);
          audio.src = fallbackGenreStream;
          audio.play().catch(() => {
            if (!cancelled) {
              audio.src = `/api/stream?url=${encodeURIComponent(fallbackGenreStream)}`;
              audio.play().catch(() => {
                if (!cancelled) setAudioError('Station currently offline, try another.');
              });
            }
          });
        } else {
          setAudioError('Station currently offline, try another.');
        }
      };

      setActiveStreamUrl(rawUrl);
      audio.onerror = tryNextFallback;
      audio.src = primarySrc;
      audio.play().catch(tryNextFallback);
    } else {
      audio.pause();
      audio.src = '';
    }

    return () => {
      cancelled = true;
    };
  }, [isPlaying, playbackMode, activeStation, activeTopSong, activeSongQueue, fetchLiveLyrics]);

  // Ensure attached local MP4 background video loops and animates smoothly across browsers
  useEffect(() => {
    const video = bgVideoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;

    const tryPlay = () => {
      if (video.paused) {
        video.play().catch(() => {
          // Will retry on next user interaction if blocked
        });
      }
    };

    tryPlay();
    video.addEventListener('loadeddata', tryPlay);
    video.addEventListener('canplay', tryPlay);
    window.addEventListener('pointerdown', tryPlay, { once: true });

    const onVisibility = () => {
      if (!document.hidden) tryPlay();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      video.removeEventListener('loadeddata', tryPlay);
      video.removeEventListener('canplay', tryPlay);
      window.removeEventListener('pointerdown', tryPlay);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [bgVideoSrc, designIndex, isDarkMode]);

  const handleOpenLiveTuner = useCallback((e?: React.MouseEvent) => {
    e?.preventDefault();
    setDesignIndex(0);
    const el = document.getElementById('tuner');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    const video = bgVideoRef.current;
    if (video) {
      video.muted = true;
      video.play().catch(() => {});
    }
  }, []);

  // Volume & Mute handling
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  const parseAndEvaluateTitle = useCallback((title: string, station: RadioStation) => {
    const lowerTitle = title.toLowerCase();

    const hasTalkTag = station.tags && (
      station.tags.includes('news') ||
      station.tags.includes('talk') ||
      station.tags.includes('podcast') ||
      station.tags.includes('sports')
    );

    if (hasTalkTag) {
      setIsLiveSong(false);
      setLyrics('');
      return;
    }

    for (const kw of AD_TALK_KEYWORDS) {
      if (lowerTitle.includes(kw)) {
        setIsLiveSong(false);
        setLyrics('');
        return;
      }
    }

    if (lowerTitle.includes(station.name.toLowerCase())) {
      setIsLiveSong(false);
      setLyrics('');
      return;
    }

    const parts = title.split(/[-–—]/);
    if (parts.length >= 2) {
      const artist = parts[0].trim();
      const track = parts.slice(1).join('-').trim();
      if (artist.length > 1 && track.length > 1) {
        setIsLiveSong(true);
        setDetectedArtist(artist);
        setDetectedTrack(track);
        fetchLiveLyrics(artist, track);
        return;
      }
    }

    setIsLiveSong(false);
    setLyrics('');
  }, [fetchLiveLyrics]);

  // Metadata polling (every 12 seconds when playing a live radio station)
  useEffect(() => {
    if (!isPlaying) {
      if (playbackMode === 'station') {
        setStreamTitle(null);
        setIsLiveSong(false);
        setLyrics('');
      }
      return;
    }

    if (playbackMode === 'song' && activeTopSong) {
      setStreamTitle(`${activeTopSong.artist} - ${activeTopSong.title}`);
      setDetectedArtist(activeTopSong.artist);
      setDetectedTrack(activeTopSong.title);
      setIsLiveSong(true);
      return;
    }

    const targetMetadataUrl = activeStreamUrl || activeStation.url_resolved;
    if (!targetMetadataUrl) {
      setStreamTitle(null);
      setIsLiveSong(false);
      setLyrics('');
      return;
    }

    const checkMetadata = async () => {
      try {
        const res = await fetch(`/api/metadata?url=${encodeURIComponent(targetMetadataUrl)}`);
        if (res.ok) {
          const data = await res.json();
          if (data && data.streamTitle) {
            const title = data.streamTitle;
            setStreamTitle(title);
            parseAndEvaluateTitle(title, activeStation);
          } else {
            setStreamTitle(null);
            setIsLiveSong(false);
          }
        }
      } catch {
        // Ignore network error
      }
    };

    checkMetadata();
    const interval = window.setInterval(checkMetadata, 12000);
    return () => window.clearInterval(interval);
  }, [isPlaying, playbackMode, activeStation, activeStreamUrl, activeTopSong, parseAndEvaluateTitle]);

  const handleToggleCrackle = () => {
    const next = !vinylCrackle;
    setVinylCrackle(next);
    radioEngine.setVinylCrackle(next);
  };

  useEffect(() => {
    try {
      window.localStorage.setItem('radionerve_saved_channels_v1', JSON.stringify(favorites));
    } catch {
      // Ignore storage error
    }
  }, [favorites]);

  useEffect(() => {
    try {
      window.localStorage.setItem('radionerve_saved_playlist_v1', JSON.stringify(savedPlaylist));
    } catch {
      // Ignore storage error
    }
  }, [savedPlaylist]);

  const handleToggleFavorite = (stationId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const matched =
      stations.find((s) => s.id === stationId) ||
      activeStationQueue.find((s) => s.id === stationId) ||
      (activeStation.id === stationId ? activeStation : undefined);
    if (matched) {
      setSavedStationsMap((prev) => ({ ...prev, [matched.id]: matched }));
    }
    setFavorites((prev) =>
      prev.includes(stationId) ? prev.filter((id) => id !== stationId) : [...prev, stationId]
    );
  };

  const handleToggleSaveSong = (song: Omit<SavedPlaylistSong, 'savedAt'>) => {
    setSavedPlaylist((prev) => {
      const exists = prev.some((item) => item.id === song.id);
      if (exists) {
        return prev.filter((item) => item.id !== song.id);
      }
      return [{ ...song, savedAt: new Date().toISOString() }, ...prev];
    });
  };

  const handleRemoveSavedSong = (songId: string) => {
    setSavedPlaylist((prev) => prev.filter((item) => item.id !== songId));
  };

  const allKnownStations = useMemo(() => {
    const map = new Map<string, RadioStation>();
    Object.values(savedStationsMap).forEach((s) => map.set(s.id, s));
    stations.forEach((s) => map.set(s.id, s));
    activeStationQueue.forEach((s) => map.set(s.id, s));
    map.set(activeStation.id, activeStation);
    return Array.from(map.values());
  }, [savedStationsMap, stations, activeStationQueue, activeStation]);

  const handleAddDedication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorInput.trim() || !messageInput.trim()) return;
    setDedications((prev) => [
      {
        id: Date.now().toString(),
        author: authorInput.trim(),
        message: messageInput.trim(),
        station: activeStation.name,
        time: 'Just now',
      },
      ...prev,
    ]);
    setAuthorInput('');
    setMessageInput('');
  };

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      const next = !prev;
      if (next) {
        radioEngine.start(activeStation);
      } else {
        radioEngine.stop();
      }
      return next;
    });
  }, [activeStation]);

  const handlePrevStation = useCallback(() => {
    if (playbackMode === 'song' && activeTopSong && activeSongQueue.length > 0) {
      const idx = activeSongQueue.findIndex((s) => s.id === activeTopSong.id);
      const prevIdx = (idx - 1 + activeSongQueue.length) % activeSongQueue.length;
      const prevSong = activeSongQueue[prevIdx] || activeSongQueue[0];
      if (prevSong) {
        setActiveTopSong(prevSong);
        setDetectedArtist(prevSong.artist);
        setDetectedTrack(prevSong.title);
        setStreamTitle(`${prevSong.artist} - ${prevSong.title}`);
        setIsLiveSong(true);
        setIsPlaying(true);
        fetchLiveLyrics(prevSong.artist, prevSong.title);
        radioEngine.start(activeStation);
      }
      return;
    }

    const queue = activeStationQueue.length > 0 ? activeStationQueue : stations;
    const currentIndex = queue.findIndex((s) => s.id === activeStation.id);
    const prevIndex = currentIndex >= 0 ? (currentIndex - 1 + queue.length) % queue.length : 0;
    const nextSt = queue[prevIndex] || queue[0] || stations[0];
    if (!nextSt) return;
    setPlaybackMode('station');
    setActiveTopSong(null);
    setHiddenYoutubeId(null);
    setActiveStation(nextSt);
    setActiveStreamUrl(nextSt.url_resolved);
    setAudioError(null);
    setIsPlaying(true);
    radioEngine.start(nextSt);
  }, [playbackMode, activeTopSong, activeSongQueue, activeStationQueue, stations, activeStation, fetchLiveLyrics]);

  const handleNextStation = useCallback(() => {
    if (playbackMode === 'song' && activeTopSong && activeSongQueue.length > 0) {
      const idx = activeSongQueue.findIndex((s) => s.id === activeTopSong.id);
      const nextIdx = (idx + 1) % activeSongQueue.length;
      const nextSong = activeSongQueue[nextIdx] || activeSongQueue[0];
      if (nextSong) {
        setActiveTopSong(nextSong);
        setDetectedArtist(nextSong.artist);
        setDetectedTrack(nextSong.title);
        setStreamTitle(`${nextSong.artist} - ${nextSong.title}`);
        setIsLiveSong(true);
        setIsPlaying(true);
        fetchLiveLyrics(nextSong.artist, nextSong.title);
        radioEngine.start(activeStation);
      }
      return;
    }

    const queue = activeStationQueue.length > 0 ? activeStationQueue : stations;
    const currentIndex = queue.findIndex((s) => s.id === activeStation.id);
    const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % queue.length : 0;
    const nextSt = queue[nextIndex] || queue[0] || stations[0];
    if (!nextSt) return;
    setPlaybackMode('station');
    setActiveTopSong(null);
    setHiddenYoutubeId(null);
    setActiveStation(nextSt);
    setActiveStreamUrl(nextSt.url_resolved);
    setAudioError(null);
    setIsPlaying(true);
    radioEngine.start(nextSt);
  }, [playbackMode, activeTopSong, activeSongQueue, activeStationQueue, stations, activeStation, fetchLiveLyrics]);

  const handleSelectStation = useCallback(
    (station: RadioStation, autoPlay = true, stationQueue?: RadioStation[]) => {
      setSavedStationsMap((prev) => ({ ...prev, [station.id]: station }));
      if (stationQueue && stationQueue.length > 0) {
        setActiveStationQueue(stationQueue);
        const map: Record<string, RadioStation> = {};
        stationQueue.forEach((s) => {
          map[s.id] = s;
        });
        setSavedStationsMap((prev) => ({ ...prev, ...map }));
      }
      setPlaybackMode('station');
      setActiveTopSong(null);
      setHiddenYoutubeId(null);
      setActiveStation(station);
      setActiveStreamUrl(station.url_resolved);
      setAudioError(null);
      if (autoPlay) {
        setIsPlaying(true);
        radioEngine.start(station);
      } else if (isPlaying) {
        radioEngine.updateStation(station);
      }
    },
    [isPlaying]
  );

  // Unified Song Playback Handler (Top Songs Sidebar, Local/Genre Top, Top 100 Modal, Saved Playlist)
  const handleToggleSongPlayback = useCallback(
    (song: TopSongEntry, songQueue?: TopSongEntry[]) => {
      if (playbackMode === 'song' && activeTopSong?.id === song.id) {
        setIsPlaying((prev) => {
          const next = !prev;
          if (next) {
            radioEngine.start(activeStation);
          } else {
            radioEngine.stop();
          }
          return next;
        });
        return;
      }

      if (songQueue && songQueue.length > 0) {
        setActiveSongQueue(songQueue);
      } else {
        setActiveSongQueue([song]);
      }
      setPlaybackMode('song');
      setActiveTopSong(song);
      setDetectedArtist(song.artist);
      setDetectedTrack(song.title);
      setStreamTitle(`${song.artist} - ${song.title}`);
      setIsLiveSong(true);
      setAudioError(null);
      setIsPlaying(true);
      fetchLiveLyrics(song.artist, song.title);
      radioEngine.start(activeStation);
    },
    [playbackMode, activeTopSong, activeStation, fetchLiveLyrics]
  );

  // Media Session API for mobile / iPhone lock screen / Chrome popup media controls
  useEffect(() => {
    if ('mediaSession' in navigator) {
      const title = playbackMode === 'song' && activeTopSong ? activeTopSong.title : (detectedTrack || streamTitle || activeStation.name);
      const artist = playbackMode === 'song' && activeTopSong ? activeTopSong.artist : (detectedArtist || activeStation.host || activeStation.city);
      const artwork = playbackMode === 'song' && activeTopSong ? activeTopSong.artwork : activeStation.image;

      navigator.mediaSession.metadata = new MediaMetadata({
        title: title || 'Radio Nerve Broadcast',
        artist: artist || 'Live Station',
        album: activeStation.genre || 'Global FM',
        artwork: [
          { src: artwork || '/assets/aistudio/Logo_transparent_64601c93.png', sizes: '512x512', type: 'image/png' }
        ]
      });

      navigator.mediaSession.setActionHandler('play', handleTogglePlay);
      navigator.mediaSession.setActionHandler('pause', handleTogglePlay);
      navigator.mediaSession.setActionHandler('previoustrack', handlePrevStation);
      navigator.mediaSession.setActionHandler('nexttrack', handleNextStation);
    }
  }, [isPlaying, playbackMode, activeTopSong, detectedTrack, detectedArtist, streamTitle, activeStation, handleTogglePlay, handlePrevStation, handleNextStation]);

  // Auto-scroll / screen shift to tuner when filters are applied
  useEffect(() => {
    if (genreFilter !== 'All Genres' || countryFilter !== 'All Countries' || selectedGlobeCountry || selectedGlobeGenre) {
      const el = document.getElementById('tuner');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [genreFilter, countryFilter, selectedGlobeCountry, selectedGlobeGenre]);

  const handlePlaySavedSong = useCallback(
    (song: SavedPlaylistSong) => {
      const queueAsEntries: TopSongEntry[] = savedPlaylist.map((item, idx) => ({
        id: item.id,
        rank: idx + 1,
        title: item.track,
        artist: item.artist,
        album: item.stationName || 'Saved Playlist',
        artwork: item.thumbnail || '',
        previewUrl: null,
        externalUrl: `https://music.youtube.com/search?q=${encodeURIComponent(`${item.artist} ${item.track}`)}`,
      }));
      const targetEntry: TopSongEntry = {
        id: song.id,
        rank: 1,
        title: song.track,
        artist: song.artist,
        album: song.stationName || 'Saved Playlist',
        artwork: song.thumbnail || '',
        previewUrl: null,
        externalUrl: `https://music.youtube.com/search?q=${encodeURIComponent(`${song.artist} ${song.track}`)}`,
      };
      handleToggleSongPlayback(targetEntry, queueAsEntries.length > 0 ? queueAsEntries : [targetEntry]);
    },
    [savedPlaylist, handleToggleSongPlayback]
  );

  const handleVolumeChange = (val: number) => {
    setVolume(val);
    if (val > 0 && isMuted) {
      setIsMuted(false);
    }
  };

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const filteredStations = useMemo(() => {
    let list = stations;
    if (showOnlyFavorites) {
      list = list.filter((s) => favorites.includes(s.id));
    }
    return list;
  }, [stations, showOnlyFavorites, favorites]);

  const displayStationForRadio = useMemo<RadioStation>(() => {
    if (playbackMode === 'song' && activeTopSong) {
      return {
        ...activeStation,
        name: activeTopSong.title,
        city: activeTopSong.artist,
        genre: activeTopSong.album || activeStation.genre,
      };
    }
    return activeStation;
  }, [playbackMode, activeTopSong, activeStation]);

  const nowPlayingTrackLabel = useMemo(() => {
    if (playbackMode === 'song' && activeTopSong) {
      return `${activeTopSong.title} — ${activeTopSong.artist}`;
    }
    if (isLiveSong && detectedArtist && detectedTrack) {
      return `${detectedTrack} — ${detectedArtist}`;
    }
    if (streamTitle) {
      return streamTitle;
    }
    return null;
  }, [playbackMode, activeTopSong, isLiveSong, detectedArtist, detectedTrack, streamTitle]);

  if (activeLegalPage) {
    return <LegalPages page={activeLegalPage} onBack={() => setActiveLegalPage(null)} />;
  }

  return (
    <div className="relative min-h-screen text-[var(--text-main)] overflow-x-hidden bg-transparent transition-colors">
      {/* Global Fixed Background Wallpaper: Dark Mode Galaxy vs Light Mode Harmonized Soil Wallpaper */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
        {isDarkMode ? (
          <>
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat brightness-[0.35] contrast-[1.15] saturate-[0.75]"
              style={{ backgroundImage: 'url("/assets/aistudio/william-zhang-hqKPgEVEc-8-unsplash_d361f331.jpg")' }}
            />
            <div className="absolute inset-0 bg-[#030408]/65" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,#030408_90%)]" />
          </>
        ) : (
          <>
            {/* Light Mode Static Sand Wallpaper: Screenshot (732).jpg in its natural rippled golden-brown sand color */}
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{
                backgroundImage:
                  'url("/assets/aistudio/Screenshot__732__a276aca5.png"), url("/Screenshot (732).jpg")',
              }}
            />
            {/* Top-to-Original Gradient: matches video_1.mp4 sand hex (#7E563A / #825C41) at the top where it meets the video's lower border, transitioning smoothly downward into the original natural color of Screenshot (732).jpg */}
            <div
              className="absolute inset-0 transition-opacity duration-150"
              style={{
                background:
                  'linear-gradient(180deg, rgba(126, 86, 58, 0.88) 0%, rgba(130, 92, 65, 0.64) 30%, rgba(134, 91, 63, 0.26) 54%, rgba(165, 117, 76, 0) 76%)',
                opacity: 'calc(1 - var(--scroll-lighten, 0) * 0.72)',
              }}
            />
            {/* Gradual Lightening on Scroll: smoothly lightens and brightens the sand wallpaper as the user scrolls down */}
            <div
              className="absolute inset-0 transition-opacity duration-150"
              style={{
                background:
                  'linear-gradient(180deg, rgba(250, 238, 220, 0.24) 0%, rgba(254, 246, 234, 0.52) 100%)',
                opacity: 'var(--scroll-lighten, 0)',
              }}
            />
            {/* Whole background glass panel-like view top to bottom in light mode */}
            <div className="absolute inset-0 backdrop-blur-[2px] bg-[#FAF4ED]/5 dark:bg-transparent pointer-events-none" />
          </>
        )}
      </div>

      {/* Subtle background beat/wave animation */}
      <SubtleBackgroundWaves />

      {/* Hidden audio element for HTTPS live streaming & song playback */}
      <audio ref={audioRef} />

      {/* Strictly Offscreen Zero-Size Audio-Only YouTube Fallback Container (No Visible Video Frame) */}
      {hiddenYoutubeId && isPlaying && (
        <div
          aria-hidden="true"
          className="sr-only pointer-events-none fixed -left-[9999px] -top-[9999px] w-0 h-0 overflow-hidden opacity-0"
        >
          <iframe
            title="Audio stream"
            width="0"
            height="0"
            src={`https://www.youtube.com/embed/${encodeURIComponent(hiddenYoutubeId)}?autoplay=1&controls=0&playsinline=1&enablejsapi=1`}
            allow="autoplay; encrypted-media"
            onError={() => {
              if (activeTopSong) {
                setFallbackBlockedIds((prev) => ({ ...prev, [activeTopSong.id]: true }));
              }
              setHiddenYoutubeId(null);
              setIsPlaying(false);
            }}
          />
        </div>
      )}

      {/* Top Bar */}
      <header className="absolute top-0 left-0 right-0 z-30 border-0 outline-none ring-0 shadow-none bg-transparent backdrop-blur-none transition-colors">
        <div className="w-full flex items-center justify-between gap-3 sm:gap-6 px-4 sm:px-8 lg:px-12 py-3.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.2)] dark:drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
          <a
            href="#tuner"
            onClick={handleOpenLiveTuner}
            aria-label="Radio Nerve — Home"
            className="inline-flex items-center gap-2.5 sm:gap-3.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] rounded p-1"
          >
            {/* Main Emblem: Microphone (constant) + Blue Globe/Nerve (breathing) */}
            <div className="relative inline-flex items-center justify-center animate-blue-globe-breathe">
              <img
                src="/assets/aistudio/Logo_transparent_64601c93.png"
                alt="Radio Nerve Emblem"
                className="h-[42px] sm:h-[52px] w-auto object-contain shrink-0"
              />
            </div>

            {/* Wordmark (Name cutout) strictly static + NE VE glitch + 3 precise 50% smaller strobe blinking yellow rings */}
            <div className="relative hidden sm:inline-flex items-center justify-center animate-ne-ve-glitch">
              <img
                src={
                  isDarkMode
                    ? '/assets/aistudio/Name_cutout_dfe81b4c.png'
                    : '/assets/aistudio/Name_for_day-cutout_-_Copy_e2a9b44d.png?v=2'
                }
                alt="Radio Nerve Wordmark"
                className="h-[31px] sm:h-[42px] w-auto object-contain shrink-0"
              />
              {/* Ring 1 (bottom left terminal ring under N) */}
              <span className="absolute bottom-[6.5%] left-[13.5%] w-0.5 h-0.5 rounded-full bg-yellow-300 animate-yellow-rings-strobe pointer-events-none" />
              {/* Ring 2 (bottom middle terminal ring) */}
              <span className="absolute bottom-[2.5%] left-[28%] w-0.5 h-0.5 rounded-full bg-yellow-300 animate-yellow-rings-strobe pointer-events-none" style={{ animationDelay: '0.15s' }} />
              {/* Ring 3 (bottom right terminal ring near bottom of R) */}
              <span className="absolute bottom-[6.5%] left-[73%] w-0.5 h-0.5 rounded-full bg-yellow-300 animate-yellow-rings-strobe pointer-events-none" style={{ animationDelay: '0.3s' }} />
            </div>
          </a>

          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-2 sm:gap-5 text-xs sm:text-sm font-bold text-black dark:font-medium dark:text-white/80"
          >
            <a
              href="#tuner"
              onClick={handleOpenLiveTuner}
              className="text-black dark:text-white/80 hover:opacity-75 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span className="sm:hidden">Tuner</span>
              <span className="hidden sm:inline">Live Tuner</span>
            </a>
            <a
              href="#globe"
              className="inline-flex items-center rounded-lg border-0 bg-transparent hover:bg-black/10 dark:hover:bg-white/10 backdrop-blur-md px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-bold text-black dark:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span className="sm:hidden">Browse</span>
              <span className="hidden sm:inline">Browse Globe</span>
            </a>
            <a
              href="#broadcasts"
              className="hidden md:inline-block text-black dark:text-white/80 hover:opacity-75 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Broadcasts
            </a>
            <button
              type="button"
              onClick={() => setShowMyDen(true)}
              className="inline-flex items-center rounded-lg border-0 bg-transparent hover:bg-black/10 dark:hover:bg-white/10 backdrop-blur-md px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-bold text-black dark:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>My Den</span>
            </button>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                const next = !isDarkMode;
                setIsDarkMode(next);
                document.documentElement.classList.toggle('dark', next);
              }}
              aria-label="Toggle light/dark theme"
              className="p-2 rounded-xl border border-black/45 dark:border-0 bg-[#f5efe6]/85 hover:bg-[#ebe1d3] text-black dark:bg-white/[0.08] dark:hover:bg-white/[0.18] backdrop-blur-md dark:text-white shadow-sm dark:shadow-[0_4px_16px_rgba(0,0,0,0.3)] transition-all cursor-pointer"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4 text-black" />}
            </button>

            {listenerProfile ? (
              <div className="inline-flex items-center gap-2">
                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-black/45 dark:border-0 bg-[#f5efe6]/85 dark:bg-white/[0.08] backdrop-blur-md px-3 py-1.5 text-xs font-bold text-black dark:text-white whitespace-nowrap shrink-0">
                  <User className="h-3.5 w-3.5 text-black dark:text-[#FF5A1F] shrink-0" />
                  <span className="max-w-[110px] truncate">{listenerProfile.name}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setListenerProfile(null);
                    try {
                      window.localStorage.removeItem('radionerve_listener_profile_v1');
                    } catch {}
                  }}
                  title="Sign Out"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-black/45 dark:border-0 bg-[#f5efe6]/85 hover:bg-[#ebe1d3] text-black dark:bg-white/[0.08] dark:hover:bg-white/[0.18] backdrop-blur-md px-3 py-1.5 text-xs font-bold dark:text-white shadow-sm dark:shadow-[0_4px_16px_rgba(0,0,0,0.3)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5 shrink-0 text-black dark:text-white" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowSignInPrompt(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-black/50 dark:border-0 bg-[#f5efe6]/90 hover:bg-white dark:bg-[#FF5A1F] dark:hover:bg-[#FF703D] backdrop-blur-md px-3.5 sm:px-4 py-1.5 text-xs font-bold text-black shadow-sm dark:shadow-[0_0_20px_rgba(255,90,31,0.4)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogIn className="h-3.5 w-3.5 shrink-0 text-black" />
                  <span>Sign In</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {showSignInPrompt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Sign in to Radio Nerve"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const cleanName = signInName.trim();
              const cleanEmail = signInEmail.trim();
              if (!cleanName || !cleanEmail) return;
              const profile = { name: cleanName, email: cleanEmail };
              setListenerProfile(profile);
              try {
                window.localStorage.setItem('radionerve_listener_profile_v1', JSON.stringify(profile));
              } catch {
                // Ignore storage error
              }
              setShowSignInPrompt(false);
              setSignInName('');
              setSignInEmail('');
            }}
            className="w-full max-w-sm rounded-3xl border-0 bg-[#030408]/85 backdrop-blur-xl p-6 space-y-4 shadow-[0_24px_80px_rgba(0,0,0,0.6)] text-white"
          >
            <div className="flex items-center gap-2.5">
              <img
                src="/assets/aistudio/Logo_transparent_64601c93.png"
                alt="Radio Nerve Logo"
                className="h-8 w-auto object-contain"
              />
              <img
                src="/assets/aistudio/Name_cutout_dfe81b4c.png"
                alt="Radio Nerve"
                className="h-6 w-auto object-contain"
              />
            </div>

            <p className="text-xs text-zinc-400 leading-relaxed">
              Sign in with your listener profile to keep your saved channels and playlists organized on this browser.
            </p>

            <div className="space-y-3">
              <div>
                <label htmlFor="signin-name" className="block text-xs text-zinc-300 mb-1">
                  Display Name
                </label>
                <input
                  id="signin-name"
                  type="text"
                  required
                  value={signInName}
                  onChange={(e) => setSignInName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-xl border-0 bg-white/[0.07] backdrop-blur-md px-3 py-2 text-xs text-white placeholder:text-zinc-400 focus:ring-1 focus:ring-[#FF5A1F] focus:outline-none transition-all"
                />
              </div>

              <div>
                <label htmlFor="signin-email" className="block text-xs text-zinc-300 mb-1">
                  Email Address
                </label>
                <input
                  id="signin-email"
                  type="email"
                  required
                  value={signInEmail}
                  onChange={(e) => setSignInEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border-0 bg-white/[0.07] backdrop-blur-md px-3 py-2 text-xs text-white placeholder:text-zinc-400 focus:ring-1 focus:ring-[#FF5A1F] focus:outline-none transition-all"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowSignInPrompt(false)}
                className="rounded-xl border-0 bg-white/[0.07] hover:bg-white/[0.14] backdrop-blur-md px-3.5 py-2 text-xs font-medium text-zinc-200 hover:text-white transition-all duration-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#FF5A1F] px-4 py-2 text-xs font-semibold text-black hover:bg-[#FF703D] transition-colors cursor-pointer"
              >
                Sign In
              </button>
            </div>
          </form>
        </div>
      )}

      {showCenterGenreModal && selectedGlobeCountry && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Select genre for ${selectedGlobeCountry}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-sm rounded-3xl border border-white/15 bg-[#030408]/90 backdrop-blur-2xl p-6 space-y-4 shadow-[0_24px_80px_rgba(0,0,0,0.8)] text-white">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wide">
                Select Genre: {selectedGlobeCountry}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setSelectedGlobeCountry(null);
                  setShowCenterGenreModal(false);
                }}
                className="text-xs text-zinc-400 hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>
            <p className="text-xs text-zinc-400">
              Pick a genre to explore live stations for {selectedGlobeCountry} on the left column.
            </p>
            <div
              className="max-h-[260px] overflow-y-auto space-y-1 pr-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
              style={{
                maskImage: 'linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)',
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setSelectedGlobeGenre('All Channels');
                  setShowCenterGenreModal(false);
                }}
                className="w-full text-center px-4 py-2.5 text-xs font-bold text-[#FF5A1F] bg-[#FF5A1F]/10 hover:bg-[#FF5A1F]/20 rounded-xl transition-colors cursor-pointer mb-1"
              >
                All Channels in {selectedGlobeCountry}
              </button>
              {allGenres.filter(g => g !== 'All Genres').map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setSelectedGlobeGenre(g);
                    setShowCenterGenreModal(false);
                  }}
                  className="w-full text-center px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white rounded-xl transition-colors cursor-pointer"
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <main className="relative z-10 bg-transparent transition-colors">
        {/* Tuner Section with Upper Background Video (Strictly Below Top Ribbon) */}
        <section id="tuner" className="relative overflow-hidden border-0 bg-transparent transition-colors">
          {/* Upper-Hero Background Video: Dark Mode (Earth video merged into #030408) vs Light Mode (video_1.mp4 merged into soil wallpaper) */}
          <div
            aria-hidden="true"
            className="absolute top-0 left-0 right-0 flex justify-center pointer-events-none select-none z-0 overflow-hidden bg-transparent"
          >
            {isDarkMode ? (
              <div
                className="relative w-full max-w-[1280px] h-[210px] sm:aspect-[16/9] shrink-0 overflow-hidden flex items-center justify-center bg-transparent"
                style={{
                  WebkitMaskImage:
                    'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.4) 10%, #000 35%, #000 88%, transparent 100%)',
                  maskImage:
                    'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.4) 10%, #000 35%, #000 88%, transparent 100%)',
                }}
              >
                <video
                  key="dark-earth-video"
                  ref={bgVideoRef}
                  src="/assets/aistudio/gemini_generated_video_a075340e_011d065d.mp4"
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  className="w-full h-full object-cover object-center block brightness-[0.94] contrast-[1.06]"
                  style={{
                    WebkitMaskImage:
                      'linear-gradient(to right, transparent 0%, rgba(0, 0, 0, 0.2) 5%, rgba(0, 0, 0, 0.72) 13%, #000 22%, #000 78%, rgba(0, 0, 0, 0.72) 87%, rgba(0, 0, 0, 0.2) 95%, transparent 100%)',
                    maskImage:
                      'linear-gradient(to right, transparent 0%, rgba(0, 0, 0, 0.2) 5%, rgba(0, 0, 0, 0.72) 13%, #000 22%, #000 78%, rgba(0, 0, 0, 0.72) 87%, rgba(0, 0, 0, 0.2) 95%, transparent 100%)',
                  }}
                />

                {/* Left, right, and lower border #030408 deep-space tint harmonizers — Earth in the center remains completely untouched */}
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-28 sm:w-44 pointer-events-none bg-gradient-to-r from-[#030408] via-[#030408]/45 to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 right-0 w-28 sm:w-44 pointer-events-none bg-gradient-to-l from-[#030408] via-[#030408]/45 to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[42%] pointer-events-none bg-gradient-to-t from-[#030408] via-[#030408]/65 to-transparent"
                />
              </div>
            ) : (
              /* Light Mode: Zero corner/side vignettes — smooth lower-border sand blend only + feathered surrounding-hex patch (#825C41) concealing the white star mark near the astronaut */
              <div
                className="relative w-full h-[210px] sm:aspect-[16/9] shrink-0 overflow-hidden flex items-center justify-center bg-transparent"
                style={{
                  WebkitMaskImage:
                    'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.4) 10%, #000 35%, #000 88%, transparent 100%)',
                  maskImage:
                    'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.4) 10%, #000 35%, #000 88%, transparent 100%)',
                }}
              >
                <video
                  key="light-mode-video-1"
                  ref={bgVideoRef}
                  src="/video_1.mp4?v=2"
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  className="w-full h-full object-cover object-center block"
                />

                {/* Soft feathered desert-sand patch matching immediate surrounding hex (#825C41 / #855E43 / #7D573D) around the white star mark near the astronaut (90.66%, 83.26%) */}
                <div
                  aria-hidden="true"
                  className="absolute pointer-events-none rounded-full"
                  style={{
                    left: '90.66%',
                    top: '83.26%',
                    width: '4.6%',
                    height: '8.2%',
                    transform: 'translate(-50%, -50%)',
                    background:
                      'radial-gradient(ellipse at 50% 50%, #825C41 0%, #825C41 52%, rgba(130, 92, 65, 0.72) 74%, rgba(130, 92, 65, 0) 100%)',
                    filter: 'blur(2px)',
                  }}
                />

                {/* Smooth lower-border sand-hex harmonizer for seamless bottom edge merge into the sand background */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[24%] pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(126, 86, 58, 0.55) 0%, rgba(130, 92, 65, 0.22) 52%, transparent 100%)',
                  }}
                />
              </div>
            )}
          </div>

          <div className="relative z-10 mx-auto max-w-[1320px] px-4 sm:px-6 pt-10 sm:pt-20 lg:pt-24 pb-10 sm:pb-16 space-y-4 sm:space-y-6">
            <div className="text-center max-w-2xl mx-auto">
              <h1
                className="font-display font-bold tracking-tight text-black dark:text-slate-100 leading-[1.08]"
                style={{
                  fontSize: 'clamp(1.4rem, 3.5vw, 3.25rem)',
                  textWrap: 'balance',
                }}
              >
                Global FM, tuned in real time.
              </h1>
            </div>

            <div className="w-full max-w-5xl mx-auto scale-[0.94] sm:scale-[0.88] origin-center my-[-1rem] sm:my-[-2.5rem] space-y-4 sm:space-y-6">
              {/* Radio Switcher Container (Console, Cassette, Handset) */}
              <div className="relative py-2">
                <RadioSwitcherContainer
                  activeStation={displayStationForRadio}
                  isPlaying={isPlaying}
                  volume={volume}
                  isMuted={isMuted}
                  onToggleMute={handleToggleMute}
                  nowPlayingTrack={nowPlayingTrackLabel}
                  onTogglePlay={handleTogglePlay}
                  onPrevStation={handlePrevStation}
                  onNextStation={handleNextStation}
                  onVolumeChange={handleVolumeChange}
                  designIndex={designIndex}
                  onDesignChange={setDesignIndex}
                />
              </div>

              {/* Channel Music Player Segment */}
              <ChannelPlayerSegment
                activeStation={activeStation}
                isPlaying={isPlaying}
                onTogglePlay={handleTogglePlay}
                onPrev={handlePrevStation}
                onNext={handleNextStation}
                favorites={favorites}
                allStations={allKnownStations}
                onToggleFavorite={(stationId) => handleToggleFavorite(stationId)}
                onSelectStation={(st) => handleSelectStation(st, true)}
                streamTitle={streamTitle}
                isLiveSong={isLiveSong}
                detectedArtist={detectedArtist}
                detectedTrack={detectedTrack}
                activeSongOverride={
                  playbackMode === 'song' && activeTopSong
                    ? {
                        title: activeTopSong.title,
                        artist: activeTopSong.artist,
                        artwork: activeTopSong.artwork,
                        album: activeTopSong.album || 'Top Songs Chart',
                      }
                    : null
                }
                lyrics={lyrics}
                isLoadingLyrics={isLoadingLyrics}
                onSearchLyrics={fetchLiveLyrics}
                savedPlaylist={savedPlaylist}
                onToggleSaveSong={handleToggleSaveSong}
                onRemoveSavedSong={handleRemoveSavedSong}
                onPlaySavedSong={handlePlaySavedSong}
                onSongIdentified={(song) => {
                  setDetectedArtist(song.artist);
                  setDetectedTrack(song.title);
                  setIsLiveSong(true);
                  setStreamTitle(`${song.artist} - ${song.title}`);
                  fetchLiveLyrics(song.artist, song.title);
                }}
              />
            </div>

            {/* Quick Access Dashboard Options */}
            <div className="rounded-3xl border-0 bg-transparent shadow-none p-5 space-y-4 transition-colors">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <span className="text-xs font-bold text-black dark:text-zinc-300 uppercase tracking-wide">
                  Quick Genre &amp; Country Access (Pick in 1-Click)
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowEditQuickButtons(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-black/45 dark:border-0 bg-[#f5efe6]/85 hover:bg-[#ebe1d3] text-black dark:bg-white/[0.08] dark:hover:bg-white/[0.18] dark:text-white backdrop-blur-md text-xs font-bold transition-all cursor-pointer shadow-sm"
                  >
                    <span>Edit Buttons</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleCrackle}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl backdrop-blur-md text-xs font-bold transition-all cursor-pointer ${
                      vinylCrackle
                        ? 'border border-black dark:border-0 bg-black/20 text-black dark:bg-[#FF5A1F]/40 dark:text-white shadow-sm'
                        : 'border border-black/45 dark:border-0 bg-[#f5efe6]/85 hover:bg-[#ebe1d3] text-black dark:bg-white/[0.08] dark:hover:bg-white/[0.18] dark:text-white shadow-sm dark:shadow-[0_4px_16px_rgba(0,0,0,0.3)]'
                    }`}
                  >
                    <span>Vinyl Crackle: {vinylCrackle ? 'On (Warm)' : 'Off'}</span>
                  </button>
                  <span className="font-mono text-[11px] font-bold text-black dark:text-[#FF5A1F]">
                    {stations.length} Active Stations
                  </span>
                </div>
              </div>

              {/* Quick Genre Scroll Bar */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-black dark:text-zinc-400 uppercase tracking-wide">
                  Quick Genres
                </span>
                <div className="overflow-x-auto whitespace-nowrap [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] flex items-center gap-2 pb-1">
                  {quickGenres.map((g) => {
                    const active = genreFilter === g;
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => {
                          setGenreFilter(active ? 'All Genres' : g);
                        }}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl backdrop-blur-md text-xs font-bold transition-all cursor-pointer shrink-0 ${
                          active
                            ? 'border border-black dark:border-0 bg-black/20 text-black dark:bg-[#FF5A1F]/40 dark:text-white shadow-sm'
                            : 'border border-black/45 dark:border-0 bg-[#f5efe6]/85 hover:bg-[#ebe1d3] text-black dark:bg-white/[0.08] dark:hover:bg-white/[0.18] dark:text-white shadow-sm dark:shadow-[0_4px_16px_rgba(0,0,0,0.3)]'
                        }`}
                      >
                        <Zap className="h-3 w-3 text-black dark:text-[#FF5A1F]" />
                        <span>{g}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Country Scroll Bar */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-black dark:text-zinc-400 uppercase tracking-wide">
                  Quick Countries
                </span>
                <div className="overflow-x-auto whitespace-nowrap [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] flex items-center gap-2 pb-1">
                  {quickCountries.map((c) => {
                    const active = countryFilter === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          setCountryFilter(active ? 'All Countries' : c);
                        }}
                        className={`px-3 py-1.5 rounded-xl backdrop-blur-md text-xs font-bold transition-all cursor-pointer shrink-0 ${
                          active
                            ? 'border border-black dark:border-0 bg-black/20 text-black dark:bg-[#FF5A1F]/40 dark:text-white shadow-sm'
                            : 'border border-black/45 dark:border-0 bg-[#e8dfd1]/90 hover:bg-[#ddd1bf] text-black dark:bg-white/[0.08] dark:hover:bg-white/[0.18] dark:text-white shadow-sm dark:shadow-[0_4px_16px_rgba(0,0,0,0.3)]'
                        }`}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Audio Error Banner */}
            {audioError && (
              <div className="rounded-xl border border-red-500/40 bg-red-950/30 p-4 text-xs text-red-200 flex items-center justify-between">
                <span>{audioError}</span>
                <button
                  type="button"
                  onClick={() => setAudioError(null)}
                  className="underline hover:text-white cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Immersive World Globe Explorer Section with Left Genres & Right Countries Columns */}
        <section id="globe" className="mx-auto max-w-[1440px] px-6 py-16 border-b border-black/20 dark:border-white/10 space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-black dark:text-slate-100">
              Immersive World Globe Explorer
            </h2>
            <p className="mt-2 text-sm text-[#111111] dark:text-slate-400">
              Explore genres on the left and countries on the right with fading lists flanking the interactive globe.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Left: Genres Vertical Column */}
            <div className="lg:col-span-2">
              <GlobeLeftGenreColumn
                genres={allGenres.filter(g => g !== 'All Genres')}
                selectedGenre={selectedGlobeGenre}
                onSelectGenre={setSelectedGlobeGenre}
                onSelectStation={(st, autoPlay, list) => handleSelectStation(st, autoPlay ?? true, list)}
                activeStationId={activeStation.id}
                onHoverStation={(st) => setHoveredCoord([st.lat, st.lng])}
                selectedCountry={selectedGlobeCountry}
                onClearCountry={() => {
                  setSelectedGlobeCountry(null);
                  setSelectedGlobeGenre(null);
                }}
                onOpenGenreModal={() => setShowCenterGenreModal(true)}
              />
            </div>

            {/* Center: Globe */}
            <div className="lg:col-span-8 flex flex-col items-center justify-center">
              <StableGlobeMap
                stations={filteredStations}
                activeStation={activeStation}
                isPlaying={isPlaying}
                onSelectStation={(st) => handleSelectStation(st, true, filteredStations)}
                hoveredCoord={hoveredCoord}
                selectedCountry={selectedGlobeCountry}
                onSelectCountry={handleSelectGlobeCountry}
              />
            </div>

            {/* Right: Countries Vertical Column */}
            <div className="lg:col-span-2">
              <GlobeRightCountryColumn
                countries={allCountries.filter(c => c !== 'All Countries')}
                selectedCountry={selectedGlobeCountry}
                onSelectCountry={handleSelectGlobeCountry}
                onSelectStation={(st, autoPlay, list) => handleSelectStation(st, autoPlay ?? true, list)}
                activeStationId={activeStation.id}
                onHoverCountry={(c) => {
                  const coord = COUNTRY_COORDINATES[c] || COUNTRY_COORDINATES['Default'];
                  setHoveredCoord(coord);
                }}
                onHoverStation={(st) => setHoveredCoord([st.lat, st.lng])}
              />
            </div>
          </div>

          {/* Alphabetical Worldwide Genres Grid (8 per row, 3 rows visible + scroll down, Top 50 channels each) */}
          <div id="broadcasts">
            <GlobeGenreExplorer
              activeStation={activeStation}
              isPlaying={isPlaying}
              favorites={favorites}
              onToggleFavorite={handleToggleFavorite}
              onSelectStation={handleSelectStation}
              onOpenTop100={() => setShowTop100Modal(true)}
              activeSong={playbackMode === 'song' ? activeTopSong : null}
              playingSongId={playbackMode === 'song' && isPlaying && activeTopSong ? activeTopSong.id : null}
              onToggleSongPreview={handleToggleSongPlayback}
              fallbackBlockedIds={fallbackBlockedIds}
              onCloseSongBar={() => {
                setPlaybackMode('station');
                setActiveTopSong(null);
                setIsPlaying(false);
                radioEngine.stop();
              }}
            />
          </div>
        </section>

        {/* Midnight Listener Logbook & Dedications Wall */}
        <section id="dedications" className="mx-auto max-w-[1320px] px-6 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-black dark:text-slate-100">
                Midnight Listener Logbook
              </h2>
              <p className="text-sm text-[#111111] dark:text-slate-400 leading-relaxed">
                Leave a cozy dedication, frequency note, or midnight greeting for fellow listeners tuned into Radio Nerve around the world.
              </p>

              <form onSubmit={handleAddDedication} className="space-y-3 pt-2">
                <div>
                  <label htmlFor="author" className="block text-xs font-bold text-black dark:text-slate-400 mb-1">
                    Your Name & City
                  </label>
                  <input
                    id="author"
                    type="text"
                    value={authorInput}
                    onChange={(e) => setAuthorInput(e.target.value)}
                    placeholder="e.g. Maya (Kyoto)"
                    className="w-full rounded-xl border border-black/45 dark:border-0 bg-[#f5efe6]/85 dark:bg-white/[0.07] backdrop-blur-md px-3.5 py-2 text-xs text-black dark:text-slate-100 placeholder:text-black/65 dark:placeholder:text-zinc-500 focus:ring-1 focus:ring-black dark:focus:ring-[#FF5A1F] focus:outline-none transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="message" className="block text-xs font-bold text-black dark:text-slate-400 mb-1">
                    Dedication or Vibe Note
                  </label>
                  <textarea
                    id="message"
                    rows={3}
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    placeholder="Say something nice for the late-night stream..."
                    className="w-full rounded-xl border border-black/45 dark:border-0 bg-[#f5efe6]/85 dark:bg-white/[0.07] backdrop-blur-md px-3.5 py-2 text-xs text-black dark:text-slate-100 placeholder:text-black/65 dark:placeholder:text-zinc-500 focus:ring-1 focus:ring-black dark:focus:ring-[#FF5A1F] focus:outline-none resize-none transition-all"
                  />
                </div>

                <button
                  type="submit"
                  className="rounded-xl border border-black/55 dark:border-0 bg-[#f5efe6]/90 hover:bg-white text-black dark:bg-white/[0.07] dark:hover:bg-white/[0.14] dark:text-white backdrop-blur-md px-4 py-2 text-xs font-bold dark:hover:text-[#FF5A1F] transition-all duration-300 cursor-pointer shadow-sm dark:shadow-[0_4px_16px_rgba(0,0,0,0.3)]"
                >
                  Send to Studio Board
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <h3 className="text-sm font-bold text-black dark:text-slate-200 tracking-wide uppercase">
                Live Studio Board ({dedications.length})
              </h3>
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-2">
                {dedications.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-black/25 dark:border-0 bg-[#f5efe6]/75 dark:bg-white/[0.04] backdrop-blur-md shadow-sm dark:shadow-[0_8px_32px_rgba(0,0,0,0.35)] p-4 space-y-2 transition-all hover:bg-[#ebe1d3]/85 dark:hover:bg-white/[0.07]"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-black dark:text-slate-100">{item.author}</span>
                      <span className="text-[#111111] dark:text-slate-500 font-mono text-[11px]">{item.time}</span>
                    </div>
                    <p className="text-sm text-[#111111] dark:text-slate-300">{item.message}</p>
                    <div className="flex items-center gap-1.5 pt-1 text-[11px] text-black dark:text-[#FF5A1F] font-mono font-bold">
                      <span>Tuned to {item.station}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-black/20 dark:border-0 bg-transparent relative z-10 transition-colors">
        <div className="mx-auto max-w-[1320px] px-6 py-8 space-y-6">
          <AdSlot format="horizontal" slotId="footer-banner" />
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <img
                src="/assets/aistudio/Logo_transparent_64601c93.png"
                alt="Radio Nerve Logo"
                className="h-7 w-auto object-contain shrink-0"
              />
              <img
                src={
                  isDarkMode
                    ? '/assets/aistudio/Name_cutout_dfe81b4c.png'
                    : '/assets/aistudio/Name_for_day-cutout_-_Copy_e2a9b44d.png?v=2'
                }
                alt="Radio Nerve"
                className="h-5 w-auto object-contain shrink-0"
              />
              <span aria-hidden="true" className="text-black dark:text-zinc-400">·</span>
              <a
                href="https://radionerve.com"
                className="text-black dark:text-zinc-300 hover:opacity-75 dark:hover:text-[#FF5A1F] transition-colors font-mono font-semibold"
              >
                radionerve.com
              </a>
            </div>

            {/* Compliance Links */}
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-black dark:text-zinc-400">
              <button
                type="button"
                onClick={() => setActiveLegalPage('privacy')}
                className="text-black dark:text-zinc-400 hover:opacity-75 dark:hover:text-[#FF5A1F] transition-colors cursor-pointer"
              >
                Privacy Policy
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => setActiveLegalPage('terms')}
                className="text-black dark:text-zinc-400 hover:opacity-75 dark:hover:text-[#FF5A1F] transition-colors cursor-pointer"
              >
                Terms & Conditions
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => setActiveLegalPage('about')}
                className="text-black dark:text-zinc-400 hover:opacity-75 dark:hover:text-[#FF5A1F] transition-colors cursor-pointer"
              >
                About Us
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => setActiveLegalPage('contact')}
                className="text-black dark:text-zinc-400 hover:opacity-75 dark:hover:text-[#FF5A1F] transition-colors cursor-pointer"
              >
                Contact Us
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-black dark:text-zinc-500">
              <span>© 2026 Radio Nerve</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Top 100 Songs Explorer Modal */}
      <TopSongs100Modal
        isOpen={showTop100Modal}
        onClose={() => setShowTop100Modal(false)}
        playingSongId={playbackMode === 'song' && isPlaying && activeTopSong ? activeTopSong.id : null}
        onTogglePreview={handleToggleSongPlayback}
      />

      {/* My Den Modal (Collection & Playlists) */}
      {showMyDen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="My Den - Collection and Playlists"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
        >
          <div className="w-full max-w-lg rounded-3xl border border-white/15 bg-[#030408]/95 backdrop-blur-2xl p-6 sm:p-7 space-y-6 shadow-[0_24px_80px_rgba(0,0,0,0.8)] text-white max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <Bookmark className="w-5 h-5 text-[#FF5A1F]" />
                <h3 className="font-display text-lg font-bold text-white tracking-tight">
                  My Den — Collection &amp; Playlists
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowMyDen(false)}
                className="p-1.5 rounded-xl hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Saved Collection Channels */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                    Saved Collection Channels ({favorites.length})
                  </h4>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {favorites.length === 0 ? (
                    <p className="text-xs text-zinc-500 py-3 text-center">No saved channels in collection yet.</p>
                  ) : (
                    favorites.map((favId) => {
                      const st = allKnownStations.find((s) => s.id === favId);
                      if (!st) return null;
                      return (
                        <div
                          key={st.id}
                          className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-white/[0.04] border border-white/10 hover:bg-white/[0.08] transition-all"
                        >
                          <div
                            onClick={() => {
                              handleSelectStation(st, true);
                              setShowMyDen(false);
                            }}
                            className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer"
                          >
                            <div className="w-9 h-9 rounded-xl overflow-hidden bg-black/20 shrink-0">
                              <ResilientImage
                                src={st.image}
                                alt={st.name}
                                title={st.name}
                                fallbackGradient={st.fallbackGradient}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-white truncate">{st.name}</p>
                              <p className="text-[10px] text-zinc-400 truncate">{st.city}, {st.country}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => handleToggleFavorite(st.id, e)}
                            className="text-xs text-red-400 hover:text-red-300 px-2.5 py-1 rounded-lg bg-red-950/30 border border-red-500/20 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Saved Playlists Songs */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                    Saved Playlist Songs ({savedPlaylist.length})
                  </h4>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {savedPlaylist.length === 0 ? (
                    <p className="text-xs text-zinc-500 py-3 text-center">No saved songs in playlist yet.</p>
                  ) : (
                    savedPlaylist.map((song) => (
                      <div
                        key={song.id}
                        className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-white/[0.04] border border-white/10 hover:bg-white/[0.08] transition-all"
                      >
                        <div
                          onClick={() => {
                            handlePlaySavedSong(song);
                            setShowMyDen(false);
                          }}
                          className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer"
                        >
                          <div className="w-9 h-9 rounded-xl overflow-hidden bg-black/20 shrink-0">
                            <ResilientImage
                              src={song.thumbnail}
                              alt={song.track}
                              title={song.track}
                              fallbackGradient="from-blue-600 to-indigo-900"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-white truncate">{song.track}</p>
                            <p className="text-[10px] text-zinc-400 truncate">{song.artist} · {song.stationName}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveSavedSong(song.id)}
                          className="text-xs text-red-400 hover:text-red-300 px-2.5 py-1 rounded-lg bg-red-950/30 border border-red-500/20 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setShowMyDen(false)}
                className="rounded-xl bg-[#FF5A1F] hover:bg-[#FF703D] px-5 py-2.5 text-xs font-bold text-white transition-colors cursor-pointer"
              >
                Close My Den
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Quick Access Buttons Modal */}
      {showEditQuickButtons && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Customize Quick Access Buttons"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
        >
          <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#030408]/95 backdrop-blur-2xl p-6 sm:p-7 space-y-6 shadow-[0_24px_80px_rgba(0,0,0,0.8)] text-white">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="font-display text-base font-bold text-white tracking-tight">
                Customize Quick Access Buttons
              </h3>
              <button
                type="button"
                onClick={() => setShowEditQuickButtons(false)}
                className="p-1.5 rounded-xl hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5">Quick Genres</label>
                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto mb-2">
                  {quickGenres.map((g) => (
                    <span key={g} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/10 text-xs font-semibold">
                      <span>{g}</span>
                      <button
                        type="button"
                        onClick={() => setQuickGenres(quickGenres.filter((item) => item !== g))}
                        className="text-zinc-400 hover:text-red-400 ml-1 cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newQuickGenreInput}
                    onChange={(e) => setNewQuickGenreInput(e.target.value)}
                    placeholder="Add genre..."
                    className="flex-1 rounded-xl bg-white/[0.07] px-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#FF5A1F]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newQuickGenreInput.trim() && !quickGenres.includes(newQuickGenreInput.trim())) {
                        setQuickGenres([...quickGenres, newQuickGenreInput.trim()]);
                        setNewQuickGenreInput('');
                      }
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#FF5A1F] text-xs font-bold text-white cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5">Quick Countries</label>
                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto mb-2">
                  {quickCountries.map((c) => (
                    <span key={c} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/10 text-xs font-semibold">
                      <span>{c}</span>
                      <button
                        type="button"
                        onClick={() => setQuickCountries(quickCountries.filter((item) => item !== c))}
                        className="text-zinc-400 hover:text-red-400 ml-1 cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newQuickCountryInput}
                    onChange={(e) => setNewQuickCountryInput(e.target.value)}
                    placeholder="Add country..."
                    className="flex-1 rounded-xl bg-white/[0.07] px-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#FF5A1F]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newQuickCountryInput.trim() && !quickCountries.includes(newQuickCountryInput.trim())) {
                        setQuickCountries([...quickCountries, newQuickCountryInput.trim()]);
                        setNewQuickCountryInput('');
                      }
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#FF5A1F] text-xs font-bold text-white cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setShowEditQuickButtons(false)}
                className="rounded-xl bg-[#FF5A1F] hover:bg-[#FF703D] px-5 py-2.5 text-xs font-bold text-white transition-colors cursor-pointer"
              >
                Save Quick Access
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

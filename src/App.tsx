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
} from 'lucide-react';
import { radioEngine } from './audio/radioEngine';
import { WorldWaveSiphonBackdrop } from './components/WorldWaveSiphonBackdrop';
import { RadioSwitcherContainer } from './components/RadioSwitcherContainer';
import { ChannelPlayerSegment, type SavedPlaylistSong } from './components/ChannelPlayerSegment';
import { GlobeGenreExplorer } from './components/GlobeGenreExplorer';
import { StableGlobeMap } from './components/StableGlobeMap';
import { SubtleBackgroundWaves } from './components/SubtleBackgroundWaves';
import { GlobeLeftGenreColumn, GlobeRightCountryColumn } from './components/GlobeSideColumns';
import { LegalPages } from './components/LegalPages';
import { TopSongs100Modal } from './components/TopSongs100Modal';
import { AdSlot } from './components/AdSlot';
import {
  COUNTRY_COORDINATES,
  RADIO_STATIONS,
  WORLD_COUNTRIES,
  cleanCountryName,
  fetchRadioBrowserStations,
  type RadioStation,
} from './data/stations';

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

export default function App() {
  const [stations, setStations] = useState<RadioStation[]>(RADIO_STATIONS);
  const [activeStation, setActiveStation] = useState<RadioStation>(RADIO_STATIONS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.72);
  const [designIndex, setDesignIndex] = useState(0);
  const [isMuted] = useState(false);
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
    RADIO_STATIONS.forEach((st) => {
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

  // Globe Side Columns State
  const [selectedGlobeGenre, setSelectedGlobeGenre] = useState<string | null>(null);
  const [selectedGlobeCountry, setSelectedGlobeCountry] = useState<string | null>(null);
  const [hoveredCoord, setHoveredCoord] = useState<[number, number] | null>(null);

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
  const [playingTop100SongId, setPlayingTop100SongId] = useState<string | null>(null);
  const top100AudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
    try {
      window.localStorage.setItem('radionerve_theme_v1', isDarkMode ? 'dark' : 'light');
    } catch {}
  }, [isDarkMode]);

  useEffect(() => {
    return () => {
      if (top100AudioRef.current) {
        top100AudioRef.current.pause();
        top100AudioRef.current.src = '';
        top100AudioRef.current = null;
      }
    };
  }, []);

  const handleToggleTop100Preview = (song: { id: string; previewUrl: string | null }) => {
    if (!song.previewUrl) return;
    if (playingTop100SongId === song.id) {
      top100AudioRef.current?.pause();
      setPlayingTop100SongId(null);
      return;
    }
    if (!top100AudioRef.current) {
      const audio = new Audio();
      audio.volume = 0.75;
      audio.addEventListener('ended', () => setPlayingTop100SongId(null));
      audio.addEventListener('error', () => setPlayingTop100SongId(null));
      top100AudioRef.current = audio;
    }
    const audio = top100AudioRef.current;
    audio.pause();
    audio.src = song.previewUrl;
    audio.play().then(() => {
      setPlayingTop100SongId(song.id);
    }).catch(() => {
      setPlayingTop100SongId(null);
    });
  };

  // Dynamic genres and countries
  const allGenres = useMemo(() => {
    const set = new Set<string>();
    stations.forEach((s) => {
      if (s.tags) {
        s.tags.split(',').forEach((t) => {
          const trimmed = t.trim();
          if (trimmed) set.add(trimmed.charAt(0).toUpperCase() + trimmed.slice(1));
        });
      }
    });
    const sorted = Array.from(set).sort((a, b) => a.localeCompare(b));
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
        setStations(fetched);
      } else {
        setStations(RADIO_STATIONS);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [countryFilter, genreFilter]);

  // HTML5 Audio playback handling
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying && activeStation.url_resolved) {
      setAudioError(null);
      audio.src = activeStation.url_resolved;
      audio.play().catch(() => {
        setAudioError('Station currently offline, try another.');
        setIsPlaying(false);
        radioEngine.stop();
      });
    } else {
      audio.pause();
      audio.src = '';
    }
  }, [isPlaying, activeStation]);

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
  }, [bgVideoSrc, designIndex]);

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

  // Metadata polling (every 12 seconds)
  useEffect(() => {
    if (!isPlaying || !activeStation.url_resolved) {
      setStreamTitle(null);
      setIsLiveSong(false);
      setLyrics('');
      return;
    }

    const checkMetadata = async () => {
      try {
        const res = await fetch(`/api/metadata?url=${encodeURIComponent(activeStation.url_resolved)}`);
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
        // Fallback simulation or ignore network error
      }
    };

    checkMetadata();
    const interval = window.setInterval(checkMetadata, 12000);
    return () => window.clearInterval(interval);
  }, [isPlaying, activeStation]);

  const parseAndEvaluateTitle = (title: string, station: RadioStation) => {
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
  };

  const fetchLiveLyrics = async (artist: string, track: string) => {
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
  };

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
    map.set(activeStation.id, activeStation);
    return Array.from(map.values());
  }, [savedStationsMap, stations, activeStation]);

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
    const currentIndex = stations.findIndex((s) => s.id === activeStation.id);
    const prevIndex = (currentIndex - 1 + stations.length) % stations.length;
    const nextSt = stations[prevIndex] || stations[0];
    setActiveStation(nextSt);
    setAudioError(null);
    if (isPlaying) {
      radioEngine.start(nextSt);
    }
  }, [stations, activeStation, isPlaying]);

  const handleNextStation = useCallback(() => {
    const currentIndex = stations.findIndex((s) => s.id === activeStation.id);
    const nextIndex = (currentIndex + 1) % stations.length;
    const nextSt = stations[nextIndex] || stations[0];
    setActiveStation(nextSt);
    setAudioError(null);
    if (isPlaying) {
      radioEngine.start(nextSt);
    }
  }, [stations, activeStation, isPlaying]);

  const handleSelectStation = useCallback(
    (station: RadioStation, autoPlay = true) => {
      setSavedStationsMap((prev) => ({ ...prev, [station.id]: station }));
      setActiveStation(station);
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

  const handleVolumeChange = (val: number) => {
    setVolume(val);
  };

  const filteredStations = useMemo(() => {
    let list = stations;
    if (showOnlyFavorites) {
      list = list.filter((s) => favorites.includes(s.id));
    }
    return list;
  }, [stations, showOnlyFavorites, favorites]);

  if (activeLegalPage) {
    return <LegalPages page={activeLegalPage} onBack={() => setActiveLegalPage(null)} />;
  }

  return (
    <div className="relative min-h-screen text-[var(--text-main)] overflow-x-hidden bg-[var(--bg-main)] transition-colors">
      {/* 1. Base Deep Space Layer (-z-30) */}
      <div className="fixed inset-0 -z-30 bg-[#000000] pointer-events-none" />

      {/* 2. Ultra-Realistic Starry Sky & Nebula Wallpaper Layers (-z-20) */}
      <div className="fixed inset-0 -z-20 pointer-events-none overflow-hidden opacity-95">
        <img
          src="/assets/aistudio/starry-sky-stars-nebula-galaxy-space-11569873920zkylpwts9i_96b080e7.jpg"
          alt="Starry Sky Nebula Wallpaper"
          className="absolute inset-0 w-full h-full object-cover opacity-90"
        />
        <img
          src="/assets/aistudio/william-zhang-hqKPgEVEc-8-unsplash_d361f331.jpg"
          alt="Deep Space Wallpaper"
          className="absolute inset-0 w-full h-full object-cover opacity-75 mix-blend-screen"
          style={{
            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, black 20%, black 80%, rgba(0,0,0,0.4) 100%)',
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, black 20%, black 80%, rgba(0,0,0,0.4) 100%)',
          }}
        />
      </div>

      {/* Subtle background beat/wave animation */}
      <SubtleBackgroundWaves />

      {/* Hidden audio element for HTTPS live streaming */}
      <audio
        ref={audioRef}
        onError={() => setAudioError('Station currently offline, try another.')}
      />

      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-color)] bg-[var(--bg-card)] backdrop-blur-md transition-colors">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-3 sm:gap-6 px-4 sm:px-6 py-2">
          <a
            href="#tuner"
            onClick={handleOpenLiveTuner}
            aria-label="Radio Nerve — Home"
            className="inline-flex items-center gap-2 sm:gap-3 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] rounded"
          >
            <img
              src="/assets/aistudio/Logo_transparent_64601c93.png"
              alt="Radio Nerve Logo"
              className="h-[42px] sm:h-[52px] w-auto object-contain shrink-0"
            />
            <img
              src="/assets/aistudio/Name_cutout_dfe81b4c.png"
              alt="Radio Nerve"
              className="h-[31px] sm:h-[42px] w-auto object-contain shrink-0"
            />
          </a>

          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-2.5 sm:gap-5 text-xs sm:text-sm font-medium text-[var(--text-muted)]"
          >
            <a
              href="#tuner"
              onClick={handleOpenLiveTuner}
              className="hover:text-[var(--text-main)] transition-colors whitespace-nowrap shrink-0"
            >
              Live Tuner
            </a>
            <a
              href="#globe"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold text-[var(--text-main)] hover:border-[#FF5A1F] hover:text-[#FF5A1F] transition-colors whitespace-nowrap shrink-0"
            >
              <Globe className="h-3.5 w-3.5 shrink-0" />
              <span>Browse Globe</span>
            </a>
            <a
              href="#broadcasts"
              className="hidden md:inline-block hover:text-[var(--text-main)] transition-colors whitespace-nowrap shrink-0"
            >
              Broadcasts
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                const next = !isDarkMode;
                setIsDarkMode(next);
                document.documentElement.classList.toggle('dark', next);
                console.log('Current theme toggle clicked:', next ? 'dark' : 'light');
              }}
              aria-label="Toggle light/dark theme"
              className="p-2 rounded-xl border-0 bg-white/[0.08] hover:bg-white/[0.18] backdrop-blur-md text-white shadow-[0_4px_16px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(255,255,255,0.18)] transition-all cursor-pointer"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {listenerProfile ? (
              <div className="inline-flex items-center gap-2">
                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border-0 bg-white/[0.08] backdrop-blur-md px-3 py-1.5 text-xs font-medium text-white whitespace-nowrap shrink-0">
                  <User className="h-3.5 w-3.5 text-[#FF5A1F] shrink-0" />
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
                  className="inline-flex items-center gap-1.5 rounded-xl border-0 bg-white/[0.08] hover:bg-white/[0.18] backdrop-blur-md px-3 py-1.5 text-xs font-semibold text-white shadow-[0_4px_16px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(255,255,255,0.18)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5 shrink-0" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowSignInPrompt(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border-0 bg-[#FF5A1F]/40 hover:bg-[#FF5A1F]/60 backdrop-blur-md px-3 sm:px-3.5 py-1.5 text-xs font-semibold text-white shadow-[0_0_20px_rgba(255,90,31,0.3)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogIn className="h-3.5 w-3.5 shrink-0" />
                  <span>Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowSignInPrompt(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border-0 bg-white/[0.08] hover:bg-white/[0.18] backdrop-blur-md px-3 sm:px-3.5 py-1.5 text-xs font-semibold text-white shadow-[0_4px_16px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(255,255,255,0.18)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <UserPlus className="h-3.5 w-3.5 shrink-0 text-[#FF5A1F]" />
                  <span>New Sign In</span>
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

      <main className="relative z-10 bg-[#F8F9FA] dark:bg-transparent transition-colors">
        {/* Tuner Section with Upper Background Video (Strictly Below Top Ribbon) & Pure Black Lower Website */}
        <section id="tuner" className="relative overflow-hidden border-0 bg-[#F8F9FA] dark:bg-transparent transition-colors">
          {/* Upper-Hero Background Video starting directly below the top ribbon, cropped strictly on left/right sides to hide watermark while preserving 100% vertical height and native HD quality */}
          {designIndex === 0 && (
            <div
              aria-hidden="true"
              className="absolute top-0 left-0 right-0 flex justify-center pointer-events-none select-none z-0 overflow-hidden bg-transparent"
            >
              {/* Side-only crop: shows 77.5% horizontal slice (8.5%..86.0%) at 100% vertical height (aspect 62:45 = 0.775 * 16:9), keeping full 1080p fidelity without upscaling */}
              <div className="relative min-w-[540px] sm:min-w-0 w-full max-w-[1120px] aspect-[62/45] shrink-0 overflow-hidden bg-transparent">
                {/* Left Side Matching Starry Sky Wallpaper Extension */}
                <div
                  aria-hidden="true"
                  className="absolute left-0 top-0 bottom-0 w-[18%] z-0 pointer-events-none overflow-hidden"
                >
                  <img
                    src="/assets/aistudio/starry-sky-stars-nebula-galaxy-space-11569873920zkylpwts9i_96b080e7.jpg"
                    alt="Starry Sky Left Extension"
                    className="w-full h-full object-cover scale-125 brightness-95"
                    style={{
                      WebkitMaskImage: 'linear-gradient(to right, black 30%, transparent 100%)',
                      maskImage: 'linear-gradient(to right, black 30%, transparent 100%)',
                    }}
                  />
                </div>

                {/* Right Side Matching Starry Sky Wallpaper Extension */}
                <div
                  aria-hidden="true"
                  className="absolute right-0 top-0 bottom-0 w-[18%] z-0 pointer-events-none overflow-hidden"
                >
                  <img
                    src="/assets/aistudio/starry-sky-stars-nebula-galaxy-space-11569873920zkylpwts9i_96b080e7.jpg"
                    alt="Starry Sky Right Extension"
                    className="w-full h-full object-cover scale-125 brightness-95"
                    style={{
                      WebkitMaskImage: 'linear-gradient(to left, black 30%, transparent 100%)',
                      maskImage: 'linear-gradient(to left, black 30%, transparent 100%)',
                    }}
                  />
                </div>

                <video
                  ref={bgVideoRef}
                  key={bgVideoSrc}
                  src={bgVideoSrc}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  onError={() => {
                    if (bgVideoSrc !== '/assets/aistudio/gemini_generated_video_2cf778d2_15a62ec3.mp4') {
                      setBgVideoSrc('/assets/aistudio/gemini_generated_video_2cf778d2_15a62ec3.mp4');
                    }
                  }}
                  style={{
                    width: '129.0323%',
                    left: '-10.9677%',
                    WebkitMaskImage: 'linear-gradient(to bottom, black 80%, transparent 100%)',
                    maskImage: 'linear-gradient(to bottom, black 80%, transparent 100%)',
                  }}
                  className="absolute top-0 bottom-0 h-full max-w-none object-fill block"
                />

                {/* Smooth atmospheric dim + seamless fade to pure black below Earth */}
                <div
                  className="absolute inset-0 pointer-events-none z-10"
                  style={{
                    background:
                      'linear-gradient(to bottom, rgba(3,4,8,0.20) 0%, rgba(3,4,8,0.14) 66%, rgba(3,4,8,0.60) 84%, rgba(3,4,8,0.94) 94%, transparent 100%)',
                  }}
                />

                {/* Smooth left & right edge feather so cropped sides melt seamlessly into pure black */}
                <div
                  className="absolute inset-0 pointer-events-none z-10"
                  style={{
                    background:
                      'linear-gradient(to right, rgba(3,4,8,0.9) 0%, rgba(3,4,8,0.5) 4%, transparent 11%, transparent 89%, rgba(3,4,8,0.5) 96%, rgba(3,4,8,0.9) 100%)',
                  }}
                />
              </div>
            </div>
          )}

          {/* Steady dark world map with active country beacon for radios 2-5 */}
          <WorldWaveSiphonBackdrop
            activeStation={activeStation}
            isPlaying={isPlaying}
            designIndex={designIndex}
          />

          <div className="relative z-10 mx-auto max-w-[1320px] px-6 pt-8 pb-14 lg:pt-10 lg:pb-16 space-y-6">
            <div className="text-center max-w-2xl mx-auto">
              <h1
                className="font-display font-bold tracking-tight text-zinc-900 dark:text-slate-100 leading-[1.08]"
                style={{
                  fontSize: 'clamp(2rem, 3.5vw, 3.25rem)',
                  textWrap: 'balance',
                }}
              >
                Global FM, tuned in real time.
              </h1>
            </div>

            {/* Radio Switcher Container */}
            <div className="relative py-2">
              <RadioSwitcherContainer
                activeStation={activeStation}
                isPlaying={isPlaying}
                volume={volume}
                onTogglePlay={handleTogglePlay}
                onPrevStation={handlePrevStation}
                onNextStation={handleNextStation}
                onVolumeChange={handleVolumeChange}
                designIndex={designIndex}
                onDesignChange={setDesignIndex}
              />
            </div>

            {/* Pure-Black Channel Music Player Segment (Channel Box + Song Artwork + Music App Links + Live Lyrics) */}
            <ChannelPlayerSegment
              activeStation={activeStation}
              isPlaying={isPlaying}
              onTogglePlay={handleTogglePlay}
              favorites={favorites}
              allStations={allKnownStations}
              onToggleFavorite={(stationId) => handleToggleFavorite(stationId)}
              onSelectStation={handleSelectStation}
              streamTitle={streamTitle}
              isLiveSong={isLiveSong}
              detectedArtist={detectedArtist}
              detectedTrack={detectedTrack}
              lyrics={lyrics}
              isLoadingLyrics={isLoadingLyrics}
              onSearchLyrics={fetchLiveLyrics}
              savedPlaylist={savedPlaylist}
              onToggleSaveSong={handleToggleSaveSong}
              onRemoveSavedSong={handleRemoveSavedSong}
            />

            {/* Quick Access Dashboard Options */}
            <div className="rounded-3xl border-0 bg-transparent shadow-none p-5 space-y-4 transition-colors">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <span className="text-xs font-semibold text-zinc-300 uppercase tracking-wide">
                  Quick Genre & Country Access (Pick in 1-Click)
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleToggleCrackle}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-0 backdrop-blur-md text-xs transition-all cursor-pointer ${
                      vinylCrackle
                        ? 'bg-[#FF5A1F]/40 text-white shadow-[0_0_20px_rgba(255,90,31,0.3)] font-semibold'
                        : 'bg-white/[0.08] hover:bg-white/[0.18] text-white shadow-[0_4px_16px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(255,255,255,0.18)]'
                    }`}
                  >
                    <span>Vinyl Crackle: {vinylCrackle ? 'On (Warm)' : 'Off'}</span>
                  </button>
                  <span className="font-mono text-[11px] text-[#FF5A1F]">
                    {stations.length} Active Stations
                  </span>
                </div>
              </div>

              {/* Quick Genre Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                {QUICK_GENRES.map((g) => {
                  const active = genreFilter === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => {
                        setGenreFilter(active ? 'All Genres' : g);
                      }}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border-0 backdrop-blur-md text-xs font-medium transition-all cursor-pointer ${
                        active
                          ? 'bg-[#FF5A1F]/40 text-white shadow-[0_0_20px_rgba(255,90,31,0.3)] font-semibold'
                          : 'bg-white/[0.08] hover:bg-white/[0.18] text-white shadow-[0_4px_16px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(255,255,255,0.18)]'
                      }`}
                    >
                      <Zap className="h-3 w-3" />
                      <span>{g}</span>
                    </button>
                  );
                })}
              </div>

              {/* Quick Country Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                {QUICK_COUNTRIES.map((c) => {
                  const active = countryFilter === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        setCountryFilter(active ? 'All Countries' : c);
                      }}
                      className={`px-3 py-1.5 rounded-xl border-0 backdrop-blur-md text-xs font-medium transition-all cursor-pointer ${
                        active
                          ? 'bg-[#FF5A1F]/40 text-white shadow-[0_0_20px_rgba(255,90,31,0.3)] font-semibold'
                          : 'bg-white/[0.08] hover:bg-white/[0.18] text-white shadow-[0_4px_16px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(255,255,255,0.18)]'
                      }`}
                    >
                      {c}
                    </button>
                  );
                })}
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
        <section id="globe" className="mx-auto max-w-[1440px] px-6 py-16 border-b border-white/10 space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
              Immersive World Globe Explorer
            </h2>
            <p className="mt-2 text-sm text-slate-400">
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
                onSelectStation={(st) => handleSelectStation(st, true)}
                activeStationId={activeStation.id}
                onHoverStation={(st) => setHoveredCoord([st.lat, st.lng])}
              />
            </div>

            {/* Center: Globe */}
            <div className="lg:col-span-8 flex flex-col items-center justify-center">
              <StableGlobeMap
                stations={filteredStations}
                activeStation={activeStation}
                isPlaying={isPlaying}
                onSelectStation={(st) => handleSelectStation(st, true)}
                hoveredCoord={hoveredCoord}
                selectedCountry={selectedGlobeCountry}
              />
            </div>

            {/* Right: Countries Vertical Column */}
            <div className="lg:col-span-2">
              <GlobeRightCountryColumn
                countries={allCountries.filter(c => c !== 'All Countries')}
                selectedCountry={selectedGlobeCountry}
                onSelectCountry={setSelectedGlobeCountry}
                onSelectStation={(st) => handleSelectStation(st, true)}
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
            />
          </div>
        </section>

        {/* Midnight Listener Logbook & Dedications Wall */}
        <section id="dedications" className="mx-auto max-w-[1320px] px-6 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-slate-100">
                Midnight Listener Logbook
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                Leave a cozy dedication, frequency note, or midnight greeting for fellow listeners tuned into Radio Nerve around the world.
              </p>

              <form onSubmit={handleAddDedication} className="space-y-3 pt-2">
                <div>
                  <label htmlFor="author" className="block text-xs text-slate-400 mb-1">
                    Your Name & City
                  </label>
                  <input
                    id="author"
                    type="text"
                    value={authorInput}
                    onChange={(e) => setAuthorInput(e.target.value)}
                    placeholder="e.g. Maya (Kyoto)"
                    className="w-full rounded-xl border-0 bg-white/[0.07] backdrop-blur-md px-3.5 py-2 text-xs text-slate-100 placeholder:text-zinc-500 focus:ring-1 focus:ring-[#FF5A1F] focus:outline-none transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="message" className="block text-xs text-slate-400 mb-1">
                    Dedication or Vibe Note
                  </label>
                  <textarea
                    id="message"
                    rows={3}
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    placeholder="Say something nice for the late-night stream..."
                    className="w-full rounded-xl border-0 bg-white/[0.07] backdrop-blur-md px-3.5 py-2 text-xs text-slate-100 placeholder:text-zinc-500 focus:ring-1 focus:ring-[#FF5A1F] focus:outline-none resize-none transition-all"
                  />
                </div>

                <button
                  type="submit"
                  className="rounded-xl border-0 bg-white/[0.07] hover:bg-white/[0.14] backdrop-blur-md px-4 py-2 text-xs font-semibold text-white hover:text-[#FF5A1F] transition-all duration-300 cursor-pointer shadow-[0_4px_16px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(255,255,255,0.12)]"
                >
                  Send to Studio Board
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <h3 className="text-sm font-semibold text-slate-200 tracking-wide uppercase">
                Live Studio Board ({dedications.length})
              </h3>
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-2">
                {dedications.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border-0 bg-white/[0.04] dark:backdrop-blur-md shadow-[0_8px_32px_rgba(0,0,0,0.35)] p-4 space-y-2 transition-all hover:bg-white/[0.07] hover:shadow-[0_0_20px_rgba(255,255,255,0.12)]"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-100">{item.author}</span>
                      <span className="text-slate-500 font-mono text-[11px]">{item.time}</span>
                    </div>
                    <p className="text-sm text-slate-300">{item.message}</p>
                    <div className="flex items-center gap-1.5 pt-1 text-[11px] text-[#FF5A1F] font-mono">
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
      <footer className="border-0 bg-white dark:bg-transparent relative z-10 transition-colors">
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
                src="/assets/aistudio/Name_cutout_dfe81b4c.png"
                alt="Radio Nerve"
                className="h-5 w-auto object-contain shrink-0"
              />
              <span aria-hidden="true">·</span>
              <a
                href="https://radionerve.com"
                className="text-zinc-600 dark:text-zinc-300 hover:text-[#FF5A1F] transition-colors font-mono"
              >
                radionerve.com
              </a>
            </div>

            {/* Compliance Links */}
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-zinc-600 dark:text-zinc-400">
              <button
                type="button"
                onClick={() => setActiveLegalPage('privacy')}
                className="hover:text-[#FF5A1F] transition-colors cursor-pointer"
              >
                Privacy Policy
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => setActiveLegalPage('terms')}
                className="hover:text-[#FF5A1F] transition-colors cursor-pointer"
              >
                Terms & Conditions
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => setActiveLegalPage('about')}
                className="hover:text-[#FF5A1F] transition-colors cursor-pointer"
              >
                About Us
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => setActiveLegalPage('contact')}
                className="hover:text-[#FF5A1F] transition-colors cursor-pointer"
              >
                Contact Us
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs text-zinc-500">
              <span>© 2026 Radio Nerve</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Top 100 Songs Explorer Modal */}
      <TopSongs100Modal
        isOpen={showTop100Modal}
        onClose={() => setShowTop100Modal(false)}
        playingSongId={playingTop100SongId}
        onTogglePreview={handleToggleTop100Preview}
      />
    </div>
  );
}

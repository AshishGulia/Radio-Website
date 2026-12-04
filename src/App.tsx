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

export default function App() {
  const [stations, setStations] = useState<RadioStation[]>(INITIAL_STATIONS);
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
        // Merge with matching initial stations to preserve local favorites and verified streams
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
      } else {
        const filtered = INITIAL_STATIONS.filter((st) => {
          const matchC = countryFilter === 'All Countries' || st.country.toLowerCase() === countryFilter.toLowerCase();
          const matchG = genreFilter === 'All Genres' || st.genre.toLowerCase().includes(genreFilter.toLowerCase());
          return matchC && matchG;
        });
        setStations(filtered.length > 0 ? filtered : INITIAL_STATIONS);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [countryFilter, genreFilter]);

  // HTML5 Audio playback handling with resilient streaming proxy fallback
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying && activeStation.url_resolved) {
      setAudioError(null);
      const isHttpsDirect = activeStation.url_resolved.startsWith('https://');
      audio.src = isHttpsDirect
        ? activeStation.url_resolved
        : `/api/stream?url=${encodeURIComponent(activeStation.url_resolved)}`;

      audio.onerror = () => {
        // If direct stream fails, auto-fallback to proxy
        if (!audio.src.includes('/api/stream') && activeStation.url_resolved) {
          audio.src = `/api/stream?url=${encodeURIComponent(activeStation.url_resolved)}`;
          audio.play().catch(() => {
            setAudioError('Station currently offline, try another.');
          });
        } else {
          setAudioError('Station currently offline, try another.');
        }
      };

      audio.play().catch(() => {
        if (!audio.src.includes('/api/stream') && activeStation.url_resolved) {
          audio.src = `/api/stream?url=${encodeURIComponent(activeStation.url_resolved)}`;
          audio.play().catch(() => {
            setAudioError('Station currently offline, try another.');
          });
        } else {
          setAudioError('Station currently offline, try another.');
        }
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
            {/* Base color matched directly to video_1.mp4 ground soil hex (#7E563A / #785238 / #81573B) */}
            <div className="absolute inset-0 bg-[#7E563A]" />
            {/* Light Mode Static Soil Wallpaper color-graded in brightness, warmth, and saturation to match video_1.mp4 ground soil hex */}
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat brightness-[0.68] contrast-[1.08] saturate-[1.26] sepia-[0.22]"
              style={{ backgroundImage: 'url("/pexels-axelle-m-isop-191279397-12303812.jpg")' }}
            />
            {/* Ground-soil hex (#785238 -> #81573B -> #865B3F) color-grading glaze preserving natural cracked soil texture */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(120, 82, 56, 0.34) 0%, rgba(129, 87, 59, 0.42) 48%, rgba(134, 91, 63, 0.48) 100%)',
              }}
            />
          </>
        )}
      </div>

      {/* Subtle background beat/wave animation */}
      <SubtleBackgroundWaves />

      {/* Hidden audio element for HTTPS live streaming */}
      <audio
        ref={audioRef}
        onError={() => setAudioError('Station currently offline, try another.')}
      />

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
            <div className="relative inline-flex items-center justify-center animate-ne-ve-glitch">
              <img
                src={
                  isDarkMode
                    ? '/assets/aistudio/Name_cutout_dfe81b4c.png'
                    : '/assets/aistudio/Name_for_day-cutout_-_Copy_e2a9b44d.png'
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
            className="flex items-center gap-2.5 sm:gap-5 text-xs sm:text-sm font-semibold text-[#1f2428] dark:font-medium dark:text-white/80"
          >
            <a
              href="#tuner"
              onClick={handleOpenLiveTuner}
              className="hover:text-[#FF5A1F] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Live Tuner
            </a>
            <a
              href="#globe"
              className="inline-flex items-center gap-1.5 rounded-lg border-0 bg-transparent hover:bg-black/[0.08] dark:hover:bg-white/10 backdrop-blur-md px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold text-[#1f2428] dark:text-white hover:text-[#FF5A1F] transition-colors whitespace-nowrap shrink-0"
            >
              <Globe className="h-3.5 w-3.5 shrink-0" />
              <span>Browse Globe</span>
            </a>
            <a
              href="#broadcasts"
              className="hidden md:inline-block hover:text-[#FF5A1F] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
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
              }}
              aria-label="Toggle light/dark theme"
              className="p-2 rounded-xl border border-stone-900/15 dark:border-0 bg-[#f5efe6]/80 hover:bg-[#ebe1d3] text-[#1f2428] dark:bg-white/[0.08] dark:hover:bg-white/[0.18] backdrop-blur-md dark:text-white shadow-sm dark:shadow-[0_4px_16px_rgba(0,0,0,0.3)] transition-all cursor-pointer"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {listenerProfile ? (
              <div className="inline-flex items-center gap-2">
                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-stone-900/15 dark:border-0 bg-[#f5efe6]/80 dark:bg-white/[0.08] backdrop-blur-md px-3 py-1.5 text-xs font-semibold text-[#1f2428] dark:text-white whitespace-nowrap shrink-0">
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
                  className="inline-flex items-center gap-1.5 rounded-xl border border-stone-900/15 dark:border-0 bg-[#f5efe6]/80 hover:bg-[#ebe1d3] text-[#1f2428] dark:bg-white/[0.08] dark:hover:bg-white/[0.18] backdrop-blur-md px-3 py-1.5 text-xs font-semibold dark:text-white shadow-sm dark:shadow-[0_4px_16px_rgba(0,0,0,0.3)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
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
                  className="inline-flex items-center gap-1.5 rounded-xl border-0 bg-[#FF5A1F] hover:bg-[#FF703D] backdrop-blur-md px-3.5 sm:px-4 py-1.5 text-xs font-semibold text-black shadow-[0_0_20px_rgba(255,90,31,0.4)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogIn className="h-3.5 w-3.5 shrink-0" />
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
                className="relative w-full max-w-[1280px] aspect-[16/9] shrink-0 overflow-hidden flex items-center justify-center bg-transparent"
                style={{
                  WebkitMaskImage:
                    'linear-gradient(to bottom, #000 0%, #000 45%, rgba(0, 0, 0, 0.65) 70%, rgba(0, 0, 0, 0.18) 86%, transparent 100%)',
                  maskImage:
                    'linear-gradient(to bottom, #000 0%, #000 45%, rgba(0, 0, 0, 0.65) 70%, rgba(0, 0, 0, 0.18) 86%, transparent 100%)',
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
                  className="max-w-full max-h-full w-auto h-auto object-contain object-center block brightness-[0.94] contrast-[1.06]"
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
              /* Light Mode: Full-width edge-to-edge video (no background image on left/right borders) + symmetrical lower-left & lower-right corner vignettes hiding the bottom-right white spot so only soil texture shows there */
              <div
                className="relative w-full aspect-[16/9] shrink-0 overflow-hidden flex items-center justify-center bg-transparent"
                style={{
                  WebkitMaskImage:
                    'linear-gradient(to bottom, #000 0%, #000 70%, rgba(0, 0, 0, 0.76) 80%, rgba(0, 0, 0, 0.32) 90%, transparent 100%)',
                  maskImage:
                    'linear-gradient(to bottom, #000 0%, #000 70%, rgba(0, 0, 0, 0.76) 80%, rgba(0, 0, 0, 0.32) 90%, transparent 100%)',
                }}
              >
                {/* Symmetrical lower-left corner vignette */}
                <div
                  className="w-full h-full"
                  style={{
                    WebkitMaskImage:
                      'radial-gradient(ellipse 36% 48% at 0% 100%, transparent 0%, transparent 56%, rgba(0, 0, 0, 0.38) 74%, rgba(0, 0, 0, 0.82) 88%, #000 100%)',
                    maskImage:
                      'radial-gradient(ellipse 36% 48% at 0% 100%, transparent 0%, transparent 56%, rgba(0, 0, 0, 0.38) 74%, rgba(0, 0, 0, 0.82) 88%, #000 100%)',
                  }}
                >
                  {/* Symmetrical lower-right corner vignette (completely hides white spot at x~90%, y~83% so soil texture shows) */}
                  <video
                    key="light-mode-video-1"
                    ref={bgVideoRef}
                    src="/video_1.mp4"
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="auto"
                    className="w-full h-full object-cover object-center block brightness-[1.02] contrast-[0.98] saturate-[1.02]"
                    style={{
                      WebkitMaskImage:
                        'radial-gradient(ellipse 36% 48% at 100% 100%, transparent 0%, transparent 56%, rgba(0, 0, 0, 0.38) 74%, rgba(0, 0, 0, 0.82) 88%, #000 100%)',
                      maskImage:
                        'radial-gradient(ellipse 36% 48% at 100% 100%, transparent 0%, transparent 56%, rgba(0, 0, 0, 0.38) 74%, rgba(0, 0, 0, 0.82) 88%, #000 100%)',
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="relative z-10 mx-auto max-w-[1320px] px-6 pt-16 sm:pt-20 lg:pt-24 pb-14 lg:pb-16 space-y-6">
            <div className="text-center max-w-2xl mx-auto">
              <h1
                className="font-display font-bold tracking-tight text-[#1f2428] dark:text-slate-100 leading-[1.08]"
                style={{
                  fontSize: 'clamp(2rem, 3.5vw, 3.25rem)',
                  textWrap: 'balance',
                }}
              >
                Global FM, tuned in real time.
              </h1>
            </div>

            <div className="w-full max-w-5xl mx-auto scale-[0.88] origin-center my-[-2.5rem] space-y-6">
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

              {/* Channel Music Player Segment */}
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
            </div>

            {/* Quick Access Dashboard Options */}
            <div className="rounded-3xl border-0 bg-transparent shadow-none p-5 space-y-4 transition-colors">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <span className="text-xs font-bold text-[#1f2428] dark:text-zinc-300 uppercase tracking-wide">
                  Quick Genre & Country Access (Pick in 1-Click)
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleToggleCrackle}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl backdrop-blur-md text-xs transition-all cursor-pointer ${
                      vinylCrackle
                        ? 'bg-[#FF5A1F] text-black dark:bg-[#FF5A1F]/40 dark:text-white shadow-[0_0_20px_rgba(255,90,31,0.3)] font-semibold'
                        : 'border border-stone-900/15 dark:border-0 bg-[#f5efe6]/85 hover:bg-[#ebe1d3] text-[#1f2428] dark:bg-white/[0.08] dark:hover:bg-white/[0.18] dark:text-white shadow-sm dark:shadow-[0_4px_16px_rgba(0,0,0,0.3)]'
                    }`}
                  >
                    <span>Vinyl Crackle: {vinylCrackle ? 'On (Warm)' : 'Off'}</span>
                  </button>
                  <span className="font-mono text-[11px] font-bold text-[#c2410c] dark:text-[#FF5A1F]">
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
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl backdrop-blur-md text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#FF5A1F] text-black dark:bg-[#FF5A1F]/40 dark:text-white shadow-[0_0_20px_rgba(255,90,31,0.3)]'
                          : 'border border-stone-900/15 dark:border-0 bg-[#f5efe6]/85 hover:bg-[#ebe1d3] text-[#1f2428] dark:bg-white/[0.08] dark:hover:bg-white/[0.18] dark:text-white shadow-sm dark:shadow-[0_4px_16px_rgba(0,0,0,0.3)]'
                      }`}
                    >
                      <Zap className="h-3 w-3 text-[#FF5A1F]" />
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
                      className={`px-3 py-1.5 rounded-xl backdrop-blur-md text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#FF5A1F] text-black dark:bg-[#FF5A1F]/40 dark:text-white shadow-[0_0_20px_rgba(255,90,31,0.3)]'
                          : 'border border-stone-900/15 dark:border-0 bg-[#e8dfd1]/90 hover:bg-[#ddd1bf] text-[#1f2428] dark:bg-white/[0.08] dark:hover:bg-white/[0.18] dark:text-white shadow-sm dark:shadow-[0_4px_16px_rgba(0,0,0,0.3)]'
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
        <section id="globe" className="mx-auto max-w-[1440px] px-6 py-16 border-b border-stone-900/10 dark:border-white/10 space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1f2428] dark:text-slate-100">
              Immersive World Globe Explorer
            </h2>
            <p className="mt-2 text-sm text-[#374151] dark:text-slate-400">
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
                onSelectStation={(st) => handleSelectStation(st, true)}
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
              <h2 className="text-2xl font-bold tracking-tight text-[#1f2428] dark:text-slate-100">
                Midnight Listener Logbook
              </h2>
              <p className="text-sm text-[#374151] dark:text-slate-400 leading-relaxed">
                Leave a cozy dedication, frequency note, or midnight greeting for fellow listeners tuned into Radio Nerve around the world.
              </p>

              <form onSubmit={handleAddDedication} className="space-y-3 pt-2">
                <div>
                  <label htmlFor="author" className="block text-xs font-medium text-[#374151] dark:text-slate-400 mb-1">
                    Your Name & City
                  </label>
                  <input
                    id="author"
                    type="text"
                    value={authorInput}
                    onChange={(e) => setAuthorInput(e.target.value)}
                    placeholder="e.g. Maya (Kyoto)"
                    className="w-full rounded-xl border border-stone-900/15 dark:border-0 bg-[#f5efe6]/85 dark:bg-white/[0.07] backdrop-blur-md px-3.5 py-2 text-xs text-[#1f2428] dark:text-slate-100 placeholder:text-[#6b7280] dark:placeholder:text-zinc-500 focus:ring-1 focus:ring-[#FF5A1F] focus:outline-none transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="message" className="block text-xs font-medium text-[#374151] dark:text-slate-400 mb-1">
                    Dedication or Vibe Note
                  </label>
                  <textarea
                    id="message"
                    rows={3}
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    placeholder="Say something nice for the late-night stream..."
                    className="w-full rounded-xl border border-stone-900/15 dark:border-0 bg-[#f5efe6]/85 dark:bg-white/[0.07] backdrop-blur-md px-3.5 py-2 text-xs text-[#1f2428] dark:text-slate-100 placeholder:text-[#6b7280] dark:placeholder:text-zinc-500 focus:ring-1 focus:ring-[#FF5A1F] focus:outline-none resize-none transition-all"
                  />
                </div>

                <button
                  type="submit"
                  className="rounded-xl border border-stone-900/15 dark:border-0 bg-[#1f2428] hover:bg-[#374151] text-white dark:bg-white/[0.07] dark:hover:bg-white/[0.14] backdrop-blur-md px-4 py-2 text-xs font-semibold dark:hover:text-[#FF5A1F] transition-all duration-300 cursor-pointer shadow-sm dark:shadow-[0_4px_16px_rgba(0,0,0,0.3)]"
                >
                  Send to Studio Board
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <h3 className="text-sm font-bold text-[#1f2428] dark:text-slate-200 tracking-wide uppercase">
                Live Studio Board ({dedications.length})
              </h3>
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-2">
                {dedications.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-stone-900/10 dark:border-0 bg-[#f5efe6]/75 dark:bg-white/[0.04] backdrop-blur-md shadow-sm dark:shadow-[0_8px_32px_rgba(0,0,0,0.35)] p-4 space-y-2 transition-all hover:bg-[#ebe1d3]/85 dark:hover:bg-white/[0.07]"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#1f2428] dark:text-slate-100">{item.author}</span>
                      <span className="text-[#4b5563] dark:text-slate-500 font-mono text-[11px]">{item.time}</span>
                    </div>
                    <p className="text-sm text-[#374151] dark:text-slate-300">{item.message}</p>
                    <div className="flex items-center gap-1.5 pt-1 text-[11px] text-[#c2410c] dark:text-[#FF5A1F] font-mono font-semibold">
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
      <footer className="border-t border-stone-900/10 dark:border-0 bg-transparent relative z-10 transition-colors">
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
                    : '/assets/aistudio/Name_for_day-cutout_-_Copy_e2a9b44d.png'
                }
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

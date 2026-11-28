import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Headphones,
  Heart,
  Play,
  Zap,
} from 'lucide-react';
import { radioEngine } from './audio/radioEngine';
import { VintageRadioPlayer } from './components/VintageRadioPlayer';
import { ResilientImage } from './components/ResilientImage';
import { StableGlobeMap } from './components/StableGlobeMap';
import { SubtleBackgroundWaves } from './components/SubtleBackgroundWaves';
import { GlobeLeftGenreColumn, GlobeRightCountryColumn } from './components/GlobeSideColumns';
import {
  COUNTRY_COORDINATES,
  HERO_STUDIO_IMAGE,
  RADIO_STATIONS,
  WORLD_COUNTRIES,
  cleanCountryName,
  fetchRadioBrowserStations,
  type RadioRegion,
  type RadioStation,
} from './data/stations';

const REGIONS: RadioRegion[] = [
  'All',
  'Asia',
  'Europe',
  'Americas',
  'Africa & ME',
  'Global',
];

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
  const [isMuted] = useState(false);
  const [regionFilter, setRegionFilter] = useState<RadioRegion>('Global');
  const [vinylCrackle, setVinylCrackle] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(['tokyo-shibuya', 'london-hackney']);
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  
  const [dedications, setDedications] = useState<Array<{ id: string; author: string; message: string; station: string; time: string }>>([
    { id: '1', author: 'Elena K.', message: 'Late night Tokyo synth waves and coffee. Pure peace.', station: 'Shibuya Midnight FM', time: '5m ago' },
    { id: '2', author: 'Liam S.', message: 'Hackney dubplates sounding incredible tonight.', station: 'Hackney Wick Radio', time: '14m ago' },
    { id: '3', author: 'Amina M.', message: 'Marine Drive dusk vibes from Nairobi.', station: 'Marine Drive Dusk', time: '32m ago' }
  ]);
  const [authorInput, setAuthorInput] = useState('');
  const [messageInput, setMessageInput] = useState('');

  // Radio-Browser API pagination & filters
  const [offset, setOffset] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState('All Genres');
  const [countryFilter, setCountryFilter] = useState('All Countries');
  const [isLoadingStations, setIsLoadingStations] = useState(false);
  const [hasMoreStations, setHasMoreStations] = useState(true);

  // Globe Side Columns State
  const [selectedGlobeGenre, setSelectedGlobeGenre] = useState<string | null>(null);
  const [selectedGlobeCountry, setSelectedGlobeCountry] = useState<string | null>(null);
  const [hoveredCoord, setHoveredCoord] = useState<[number, number] | null>(null);

  // Live Stream & Lyrics State
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [streamTitle, setStreamTitle] = useState<string | null>(null);
  const [isLiveSong, setIsLiveSong] = useState(false);
  const [detectedArtist, setDetectedArtist] = useState('');
  const [detectedTrack, setDetectedTrack] = useState('');
  const [lyrics, setLyrics] = useState('');
  const [isLoadingLyrics, setIsLoadingLyrics] = useState(false);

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
    setIsLoadingStations(true);
    fetchRadioBrowserStations({
      limit: 50,
      offset: 0,
      name: searchQuery,
      country: countryFilter,
      tag: genreFilter,
    }).then((fetched) => {
      if (!isMounted) return;
      if (fetched.length > 0) {
        setStations(fetched);
        setHasMoreStations(fetched.length === 50);
      } else {
        setStations(RADIO_STATIONS);
        setHasMoreStations(false);
      }
      setIsLoadingStations(false);
    });

    return () => {
      isMounted = false;
    };
  }, [searchQuery, countryFilter, genreFilter]);

  const handleLoadMore = async () => {
    const nextOffset = offset + 50;
    setIsLoadingStations(true);
    const more = await fetchRadioBrowserStations({
      limit: 50,
      offset: nextOffset,
      name: searchQuery,
      country: countryFilter,
      tag: genreFilter,
    });
    setIsLoadingStations(false);
    if (more.length > 0) {
      setStations((prev) => [...prev, ...more]);
      setOffset(nextOffset);
      setHasMoreStations(more.length === 50);
    } else {
      setHasMoreStations(false);
    }
  };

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

  const handleToggleFavorite = (stationId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setFavorites((prev) =>
      prev.includes(stationId) ? prev.filter((id) => id !== stationId) : [...prev, stationId]
    );
  };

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

  return (
    <div className="relative min-h-screen bg-black text-[#F8FAFC] overflow-x-hidden">
      {/* Subtle background beat/wave animation */}
      <SubtleBackgroundWaves />

      {/* Hidden audio element for HTTPS live streaming */}
      <audio
        ref={audioRef}
        onError={() => setAudioError('Station currently offline, try another.')}
      />

      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-black/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-8 px-6 py-4">
          <a
            href="#tuner"
            className="font-display text-xl font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] rounded"
          >
            Radio Nerve
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
          >
            <a href="#tuner" className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0">
              Live Tuner
            </a>
            <a href="#broadcasts" className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0">
              Broadcasts
            </a>
            <a href="#globe" className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0">
              World Globe
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowOnlyFavorites((p) => !p)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded transition-colors cursor-pointer border ${
                showOnlyFavorites
                  ? 'bg-[#FF5A1F] text-black font-semibold border-[#FF5A1F]'
                  : 'bg-white/5 text-slate-300 hover:text-white border-white/10'
              }`}
            >
              <Heart className={`h-3 w-3 ${showOnlyFavorites ? 'fill-current text-black' : ''}`} />
              <span>Favorites ({favorites.length})</span>
            </button>

            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex items-center gap-2 rounded-lg bg-[#FF5A1F] px-3.5 py-1.5 text-xs font-semibold text-black hover:bg-[#FF703D] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
            >
              <Headphones className="h-3 w-3" />
              <span>{isPlaying ? 'Pause Stream' : 'Listen Live'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {/* Hero & Vintage Radio Player Console (Below the description of dynamic global etc.) */}
        <section id="tuner" className="relative overflow-hidden border-b border-white/10">
          <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
            <img
              src={activeStation.image || HERO_STUDIO_IMAGE}
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover opacity-20 scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/88 to-black" />
          </div>

          <div className="relative mx-auto max-w-[1320px] px-6 pt-10 pb-16 lg:pt-12 lg:pb-20 space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
              <div className="max-w-2xl">
                <h1
                  className="font-display font-bold tracking-tight text-slate-100 leading-[1.08]"
                  style={{
                    fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)',
                    textWrap: 'balance',
                  }}
                >
                  Global FM, tuned in real time.
                </h1>
                <p className="mt-3 text-base text-slate-300 leading-relaxed max-w-xl">
                  Dynamic global radio powered by Radio-Browser API with live signal acquisition from around the world, secure HTTPS streams, and warm analog atmosphere.
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-400 whitespace-nowrap shrink-0">
                <span className="font-mono text-[#E8C177] tabular-nums font-semibold">
                  {activeStation.frequency}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {activeStation.city}, {activeStation.country}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeStation.bitrate}</span>
              </div>
            </div>

            {/* Vintage Radio Player with Antenna Radiating Signals & Dark Global Map Accumulation Background */}
            <div className="relative py-4">
              <VintageRadioPlayer
                activeStation={activeStation}
                isPlaying={isPlaying}
                volume={volume}
                onTogglePlay={handleTogglePlay}
                onPrevStation={handlePrevStation}
                onNextStation={handleNextStation}
                onVolumeChange={handleVolumeChange}
              />
            </div>

            {/* Quick Access Dashboard Options */}
            <div className="rounded-2xl border border-white/10 bg-black/60 backdrop-blur-md p-5 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wide">
                  Quick Genre & Country Access (Pick in 1-Click)
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleToggleCrackle}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs transition-colors cursor-pointer ${
                      vinylCrackle
                        ? 'bg-[#FF5A1F]/20 text-[#FF5A1F] border border-[#FF5A1F]/40 font-medium'
                        : 'bg-white/5 text-slate-400 hover:text-slate-200 border border-white/10'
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
                        setOffset(0);
                      }}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#FF5A1F] text-black font-semibold'
                          : 'bg-white/5 border border-white/10 text-slate-300 hover:border-white/35 hover:text-white'
                      }`}
                    >
                      <Zap className="h-2.5 w-2.5" />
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
                        setOffset(0);
                      }}
                      className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#FF5A1F] text-black font-semibold'
                          : 'bg-white/5 border border-white/10 text-slate-300 hover:border-white/35 hover:text-white'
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

        {/* Section 2: Radio-Browser API Stations Catalog & Filters */}
        <section id="broadcasts" className="mx-auto max-w-[1320px] px-6 py-16 border-b border-white/10 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
                Radio-Browser Global Stations
              </h2>
              <p className="mt-2 text-sm text-slate-400 max-w-xl">
                Dynamically fetched secure HTTPS streams from around the world. Filter by genre or country below.
              </p>
            </div>

            {/* Region / Category Tabs */}
            <div className="flex flex-wrap items-center gap-6" role="group" aria-label="Region filter">
              {REGIONS.map((region) => {
                const active = regionFilter === region;
                return (
                  <button
                    key={region}
                    type="button"
                    onClick={() => setRegionFilter(region)}
                    className={`pb-1 text-xs uppercase tracking-wider font-medium transition-colors cursor-pointer border-b-2 focus-visible:outline-none ${
                      active
                        ? 'border-[#FF5A1F] text-slate-100 font-semibold'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {region}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filter Controls Bar */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-2xl border border-white/10 bg-black p-6">
            <div>
              <label htmlFor="search-input" className="block text-xs text-slate-400 mb-1">
                Search Station Name
              </label>
              <input
                id="search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g. BBC, Jazz, Tokyo..."
                className="w-full rounded-lg border border-white/10 bg-[#0a0a0a] px-3.5 py-2 text-xs text-slate-100 placeholder:text-slate-600 focus:border-[#FF5A1F] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="genre-select" className="block text-xs text-slate-400 mb-1">
                Filter by Genre (A-Z)
              </label>
              <select
                id="genre-select"
                value={genreFilter}
                onChange={(e) => setGenreFilter(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#0a0a0a] px-3.5 py-2 text-xs text-slate-100 focus:border-[#FF5A1F] focus:outline-none cursor-pointer"
              >
                {allGenres.map((g) => (
                  <option key={g} value={g} className="bg-black text-slate-100">
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="country-select" className="block text-xs text-slate-400 mb-1">
                Filter by Country (A-Z)
              </label>
              <select
                id="country-select"
                value={countryFilter}
                onChange={(e) => setCountryFilter(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#0a0a0a] px-3.5 py-2 text-xs text-slate-100 focus:border-[#FF5A1F] focus:outline-none cursor-pointer"
              >
                {allCountries.map((c) => (
                  <option key={c} value={c} className="bg-black text-slate-100">
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Stations Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredStations.map((station) => {
              const isCurrent = station.id === activeStation.id;
              const isFav = favorites.includes(station.id);
              return (
                <article
                  key={station.id}
                  className={`group flex flex-col rounded-2xl border overflow-hidden transition-colors bg-black ${
                    isCurrent
                      ? 'border-[#FF5A1F]/70'
                      : 'border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#111111]">
                    <ResilientImage
                      src={station.image}
                      alt={station.imageAlt}
                      title={station.name}
                      fallbackGradient={station.fallbackGradient}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                    
                    <button
                      type="button"
                      onClick={(e) => handleToggleFavorite(station.id, e)}
                      aria-label="Toggle favorite"
                      className="absolute top-3 right-3 flex h-6 w-6 items-center justify-center rounded-full bg-black/65 border border-white/15 text-slate-200 hover:text-white backdrop-blur-sm cursor-pointer"
                    >
                      <Heart className={`h-3 w-3 ${isFav ? 'fill-[#FF5A1F] text-[#FF5A1F]' : ''}`} />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <p className="text-[11px] text-slate-400">
                        <span className="font-mono text-[#FF5A1F] tabular-nums">
                          {station.frequency}
                        </span>
                        <span className="mx-1">·</span>
                        <span className="truncate">{station.city}</span>
                      </p>

                      <h3 className="mt-1.5 text-base font-semibold text-slate-100 tracking-tight truncate">
                        {station.name}
                      </h3>

                      <p className="mt-0.5 text-[11px] text-slate-400 truncate">
                        {station.genre}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                      <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                        {station.country}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleSelectStation(station, true)}
                        className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[9px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FF5A1F] ${
                          isCurrent && isPlaying
                            ? 'bg-[#FF5A1F] text-black'
                            : 'bg-[#111111] text-slate-100 hover:bg-[#FF5A1F] hover:text-black'
                        }`}
                      >
                        <Play className="h-2 w-2 fill-current" />
                        <span>
                          {isCurrent && isPlaying ? 'Playing' : 'Tune In'}
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Load More Button */}
          {hasMoreStations && (
            <div className="flex justify-center pt-8">
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={isLoadingStations}
                className="rounded-xl border border-white/10 bg-[#111111] px-4 py-2 text-[11px] font-semibold text-slate-200 hover:border-[#FF5A1F] hover:text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                {isLoadingStations ? 'Loading More Stations...' : 'Load More Stations (+50)'}
              </button>
            </div>
          )}
        </section>

        {/* Immersive World Globe Explorer Section with Left Genres & Right Countries Columns */}
        <section id="globe" className="mx-auto max-w-[1320px] px-6 py-16 border-b border-white/10 space-y-8">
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
                    className="w-full rounded-lg border border-white/10 bg-[#0a0a0a] px-3.5 py-2 text-xs text-slate-100 placeholder:text-slate-600 focus:border-[#FF5A1F] focus:outline-none"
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
                    className="w-full rounded-lg border border-white/10 bg-[#0a0a0a] px-3.5 py-2 text-xs text-slate-100 placeholder:text-slate-600 focus:border-[#FF5A1F] focus:outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="rounded-lg bg-[#FF5A1F] px-4 py-2 text-xs font-semibold text-black hover:bg-[#FF703D] transition-colors cursor-pointer"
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
                    className="rounded-xl border border-white/10 bg-black p-4 space-y-2 transition-colors hover:border-white/25"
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
      <footer className="border-t border-white/10 bg-black relative z-10">
        <div className="mx-auto flex max-w-[1320px] flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-6 py-8 text-xs text-slate-400">
          <div className="flex items-center gap-3">
            <span className="font-display text-sm font-semibold text-slate-100">
              Radio Nerve
            </span>
            <span aria-hidden="true">·</span>
            <span>Global Independent FM Network</span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <span>Space: Play / Pause</span>
            <span aria-hidden="true">·</span>
            <span>Left / Right Arrows: Change Frequency</span>
            <span aria-hidden="true">·</span>
            <span>© 2026 Radio Nerve</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

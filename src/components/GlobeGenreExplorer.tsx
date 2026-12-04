import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Globe2, Heart, Loader2, Play, Pause, Radio, X, Layers, Volume2, ExternalLink } from 'lucide-react';
import { WORLD_GENRE_CATEGORIES, type WorldGenreCategory } from '../data/genres';
import { fetchRadioBrowserStations, type RadioStation } from '../data/stations';
import { ResilientImage } from './ResilientImage';
import { TopSongsSidebar, type TopSongEntry } from './TopSongsSidebar';

interface GlobeGenreExplorerProps {
  activeStation: RadioStation;
  isPlaying: boolean;
  favorites: string[];
  onToggleFavorite: (stationId: string, e?: React.MouseEvent) => void;
  onSelectStation: (station: RadioStation, autoPlay?: boolean) => void;
  onOpenTop100?: () => void;
}

function extractYoutubeId(input?: string | null): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const match = trimmed.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

export function GlobeGenreExplorer({
  activeStation,
  isPlaying,
  favorites,
  onToggleFavorite,
  onSelectStation,
  onOpenTop100,
}: GlobeGenreExplorerProps) {
  const [selectedGenre, setSelectedGenre] = useState<WorldGenreCategory | null>(null);
  const [chartGenreId, setChartGenreId] = useState<string>('pop');
  const [topChannels, setTopChannels] = useState<RadioStation[]>([]);
  const [isLoadingChannels, setIsLoadingChannels] = useState(false);

  // Single Active Track State (Strict Audio-Only)
  const [activeSong, setActiveSong] = useState<TopSongEntry | null>(null);
  const [playingSongId, setPlayingSongId] = useState<string | null>(null);
  const [hiddenYoutubeId, setHiddenYoutubeId] = useState<string | null>(null);
  const [fallbackBlockedIds, setFallbackBlockedIds] = useState<Record<string, boolean>>({});

  const channelsPanelRef = useRef<HTMLDivElement | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        previewAudioRef.current.src = '';
        previewAudioRef.current = null;
      }
    };
  }, []);

  const stopAllTopSongAudio = () => {
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current.src = '';
    }
    setHiddenYoutubeId(null);
    setPlayingSongId(null);
  };

  const handleToggleSongPreview = (song: TopSongEntry) => {
    // If clicking the currently playing song, pause/stop it cleanly
    if (playingSongId === song.id) {
      stopAllTopSongAudio();
      return;
    }

    // Stop any previous track first so only one song plays at a time
    stopAllTopSongAudio();
    setActiveSong(song);

    const directAudioUrl = song.audioUrl || song.previewUrl;
    const ytId = extractYoutubeId(song.youtubeId) || extractYoutubeId(song.youtubeUrl);

    // 1. Primary: Direct HTML5 audio stream
    if (directAudioUrl) {
      if (!previewAudioRef.current) {
        const audio = new Audio();
        audio.volume = 0.75;
        audio.addEventListener('ended', () => {
          setPlayingSongId(null);
        });
        previewAudioRef.current = audio;
      }

      const audio = previewAudioRef.current;
      audio.onerror = () => {
        // Fallback to hidden YouTube audio if available, otherwise mark blocked for subtle YT Music link
        if (ytId) {
          setHiddenYoutubeId(ytId);
          setPlayingSongId(song.id);
        } else {
          setPlayingSongId(null);
          setFallbackBlockedIds((prev) => ({ ...prev, [song.id]: true }));
        }
      };

      audio.src = directAudioUrl;
      setPlayingSongId(song.id);
      audio.play().catch(() => {
        if (ytId) {
          setHiddenYoutubeId(ytId);
          setPlayingSongId(song.id);
        } else {
          setPlayingSongId(null);
          setFallbackBlockedIds((prev) => ({ ...prev, [song.id]: true }));
        }
      });
      return;
    }

    // 2. Secondary: Visually-hidden / zero-size offscreen YouTube audio player
    if (ytId) {
      setHiddenYoutubeId(ytId);
      setPlayingSongId(song.id);
      return;
    }

    // 3. Fallback: No direct stream or embed available — surface subtle YT Music fallback link
    setFallbackBlockedIds((prev) => ({ ...prev, [song.id]: true }));
  };

  useEffect(() => {
    if (!selectedGenre) return;
    let isMounted = true;
    setIsLoadingChannels(true);
    setTopChannels([]);

    const loadTop50 = async () => {
      const primary = await fetchRadioBrowserStations({
        limit: 50,
        offset: 0,
        tag: selectedGenre.tag,
      });

      let merged = [...primary];

      if (merged.length < 50) {
        const extra = await fetchRadioBrowserStations({
          limit: 50,
          offset: 0,
          name: selectedGenre.name,
        });
        const existingIds = new Set(merged.map((s) => s.id));
        for (const st of extra) {
          if (!existingIds.has(st.id)) {
            existingIds.add(st.id);
            merged.push(st);
          }
          if (merged.length >= 50) break;
        }
      }

      if (isMounted) {
        setTopChannels(merged.slice(0, 50));
        setIsLoadingChannels(false);
      }
    };

    loadTop50();

    return () => {
      isMounted = false;
    };
  }, [selectedGenre]);

  const handleSelectGenre = (genre: WorldGenreCategory) => {
    setChartGenreId(genre.id);
    if (selectedGenre?.id === genre.id) {
      setSelectedGenre(null);
      return;
    }
    setSelectedGenre(genre);
    window.setTimeout(() => {
      channelsPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 100);
  };

  return (
    <div className="pt-8 border-t border-white/10 space-y-8">
      {/* Strictly Non-Visual Zero-Size Offscreen Container for YouTube Audio Fallback */}
      {hiddenYoutubeId && playingSongId && (
        <div
          aria-hidden="true"
          className="sr-only pointer-events-none fixed -left-[9999px] -top-[9999px] w-0 h-0 overflow-hidden opacity-0"
        >
          <iframe
            width="0"
            height="0"
            tabIndex={-1}
            title="Hidden Audio Stream"
            src={`https://www.youtube.com/embed/${encodeURIComponent(
              hiddenYoutubeId
            )}?autoplay=1&controls=0&disablekb=1&fs=0&modestbranding=1&playsinline=1`}
            allow="autoplay; encrypted-media"
            onError={() => {
              if (activeSong) {
                setFallbackBlockedIds((prev) => ({ ...prev, [activeSong.id]: true }));
              }
              stopAllTopSongAudio();
            }}
          />
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#1f2428] dark:text-white">
            Worldwide Genres & Top Charts (A–Z)
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-[#374151] dark:text-zinc-400">
            Explore Top Songs side by side in pure audio-only mode and click any genre thumbnail to open its Top 50 live channels worldwide.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenTop100}
            className="inline-flex items-center gap-2 rounded-xl border-0 bg-[#1f2428] hover:bg-[#374151] text-[#f5efe6] dark:bg-[#FF5A1F] dark:hover:bg-[#FF703D] dark:text-black px-4 py-2 text-xs font-semibold shadow-[0_6px_20px_rgba(0,0,0,0.12)] dark:shadow-[0_6px_20px_rgba(0,0,0,0.5)] transition-all cursor-pointer"
          >
            <Layers className="w-4 h-4" />
            <span>Top 100 Songs Explorer</span>
          </button>
          <div className="hidden sm:flex items-center gap-2 text-[11px] font-mono text-[#4b5563] dark:text-zinc-400 whitespace-nowrap shrink-0">
            <span>{WORLD_GENRE_CATEGORIES.length} Genres</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#c2410c] dark:text-[#FF5A1F] font-semibold">Top 50 Worldwide Each</span>
          </div>
        </div>
      </div>

      {/* Clean Audio-Only Controller Bar when a Top Song is actively playing or selected */}
      {activeSong && (playingSongId === activeSong.id || fallbackBlockedIds[activeSong.id]) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FF5A1F]/40 bg-[#f5efe6]/95 dark:bg-black/55 backdrop-blur-xl px-4 py-2.5 text-xs text-[#1f2428] dark:text-white shadow-[0_8px_24px_rgba(31,36,40,0.18)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.5)]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => handleToggleSongPreview(activeSong)}
              aria-label={playingSongId === activeSong.id ? 'Pause Top Song audio' : 'Play Top Song audio'}
              className="w-8 h-8 rounded-full bg-[#FF5A1F] text-black flex items-center justify-center shrink-0 cursor-pointer hover:bg-[#FF703D] transition-colors"
            >
              {playingSongId === activeSong.id ? (
                <Pause className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              )}
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[#c2410c] dark:text-[#FF5A1F] font-semibold">
                  <Volume2 className="w-3 h-3" />
                  <span>{playingSongId === activeSong.id ? 'Audio-Only Stream' : 'Stream Restricted'}</span>
                </span>
                <span className="text-[#4b5563] dark:text-zinc-600">·</span>
                <span className="font-semibold text-[#1f2428] dark:text-white truncate">{activeSong.title}</span>
              </div>
              <p className="text-[11px] text-[#374151] dark:text-zinc-400 truncate">{activeSong.artist}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={
                activeSong.youtubeUrl ||
                `https://music.youtube.com/search?q=${encodeURIComponent(
                  `${activeSong.title} ${activeSong.artist}`
                )}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-900/20 dark:border-white/15 bg-white/80 hover:bg-white dark:bg-white/[0.06] dark:hover:bg-white/[0.14] px-2.5 py-1 text-[11px] font-semibold text-[#1f2428] dark:text-zinc-200 dark:hover:text-white transition-colors"
            >
              <span>Open on YouTube Music</span>
              <ExternalLink className="w-3 h-3 text-[#FF5A1F]" />
            </a>
            <button
              type="button"
              onClick={() => {
                stopAllTopSongAudio();
                setActiveSong(null);
              }}
              aria-label="Close audio bar"
              className="p-1 rounded-lg text-[#4b5563] hover:text-[#1f2428] dark:text-zinc-400 dark:hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Side-by-Side Top Songs (Timeframe) & Local / Genre Top Sidebars */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <TopSongsSidebar
          variant="timeframe"
          playingSongId={playingSongId}
          onTogglePreview={handleToggleSongPreview}
          fallbackBlockedIds={fallbackBlockedIds}
        />
        <TopSongsSidebar
          variant="context"
          selectedGenreId={chartGenreId}
          onChangeGenreId={setChartGenreId}
          playingSongId={playingSongId}
          onTogglePreview={handleToggleSongPreview}
          fallbackBlockedIds={fallbackBlockedIds}
        />
      </div>

      {/* Worldwide Genres Grid */}
      <div className="rounded-3xl border-0 bg-transparent shadow-none p-4 space-y-3 transition-colors">
        <h4 className="font-display text-sm font-bold tracking-tight text-[#1f2428] dark:text-white">
          Worldwide Music Genres (Select to Load Top 50 Channels)
        </h4>
        <div
          role="region"
          aria-label="Alphabetical Worldwide Music Genres"
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 max-h-[364px] overflow-y-auto dark-thin-scroll pr-1.5"
        >
          {WORLD_GENRE_CATEGORIES.map((genre) => {
            const isSelected = selectedGenre?.id === genre.id;
            return (
              <button
                key={genre.id}
                type="button"
                onClick={() => handleSelectGenre(genre)}
                aria-pressed={isSelected}
                className={`glossy-genre-btn group relative h-[112px] w-full rounded-xl text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                  isSelected ? 'glossy-genre-btn-active' : ''
                }`}
              >
                <ResilientImage
                  src={genre.image}
                  fallbackSrc={genre.fallbackImage}
                  iconKind={genre.iconKind}
                  hideFallbackLabel
                  alt={genre.imageAlt}
                  title={genre.name}
                  fallbackGradient={genre.fallbackGradient}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />

                <div
                  aria-hidden="true"
                  className={`absolute inset-0 bg-gradient-to-b ${genre.tintOverlay} z-10`}
                />

                <div
                  aria-hidden="true"
                  className="absolute top-0 left-2 right-2 h-[1px] bg-gradient-to-r from-transparent via-white/75 to-transparent z-20 pointer-events-none"
                />

                <div className="relative z-20 h-full w-full p-2.5 flex flex-col justify-between">
                  <div className="flex justify-end">
                    <span className="text-[9px] font-mono uppercase tracking-wider text-white/90 bg-black/65 backdrop-blur-xs px-1.5 py-0.5 rounded border border-white/20 shadow-xs">
                      Top 50
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="block font-display text-xs font-bold text-white leading-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] truncate">
                      {genre.name}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="pt-2 border-t border-stone-900/15 dark:border-white/10 flex items-center justify-center gap-1.5 text-[11px] text-[#374151] dark:text-zinc-400">
          <ChevronDown className="w-3.5 h-3.5 text-[#FF5A1F]" />
          <span>Scroll down inside genres for rows 4–5 (A–Z)</span>
        </div>
      </div>

      {/* Top 50 Worldwide Channels Panel for Selected Genre */}
      {selectedGenre && (
        <div
          ref={channelsPanelRef}
          className="rounded-3xl border-0 bg-transparent p-5 sm:p-6 space-y-5 shadow-none"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-stone-900/15 dark:border-white/10">
            <div className="flex items-center gap-3.5">
              <div className="glossy-genre-btn w-12 h-12 rounded-xl shrink-0 overflow-hidden">
                <ResilientImage
                  src={selectedGenre.image}
                  fallbackSrc={selectedGenre.fallbackImage}
                  iconKind={selectedGenre.iconKind}
                  hideFallbackLabel
                  alt={selectedGenre.imageAlt}
                  title={selectedGenre.name}
                  fallbackGradient={selectedGenre.fallbackGradient}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#c2410c] dark:text-[#FF5A1F] font-semibold">
                  <Globe2 className="w-3.5 h-3.5" />
                  <span>Top 50 Worldwide Channels</span>
                </div>
                <h4 className="font-display text-lg sm:text-xl font-bold text-[#1f2428] dark:text-white">
                  {selectedGenre.name} Radio
                </h4>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {!isLoadingChannels && (
                <span className="font-mono text-xs text-[#374151] dark:text-zinc-400 tabular-nums">
                  {topChannels.length} Live Channels
                </span>
              )}
              <button
                type="button"
                onClick={() => setSelectedGenre(null)}
                aria-label="Close genre channels"
                className="inline-flex items-center gap-1 rounded-xl border border-stone-900/15 dark:border-0 bg-[#f5efe6]/90 hover:bg-[#ebe1d3] dark:bg-white/[0.07] dark:hover:bg-white/[0.14] backdrop-blur-md px-3 py-1.5 text-xs font-semibold text-[#1f2428] dark:text-zinc-200 dark:hover:text-white transition-all duration-300 cursor-pointer shadow-xs"
              >
                <X className="w-3.5 h-3.5" />
                <span>Close</span>
              </button>
            </div>
          </div>

          {isLoadingChannels ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-[#374151] dark:text-zinc-400">
              <Loader2 className="w-6 h-6 text-[#FF5A1F] animate-spin" />
              <p className="text-xs font-mono">
                Fetching Top 50 worldwide {selectedGenre.name} stations...
              </p>
            </div>
          ) : topChannels.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <Radio className="w-6 h-6 text-[#4b5563] dark:text-zinc-500 mx-auto" />
              <p className="text-sm text-[#1f2428] dark:text-zinc-300">
                No live HTTPS channels found for {selectedGenre.name} right now.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 max-h-[540px] overflow-y-auto dark-thin-scroll pr-1.5">
              {topSongsMapOrChannels(topChannels, activeStation, isPlaying, favorites, onToggleFavorite, onSelectStation)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function topSongsMapOrChannels(
  topChannels: RadioStation[],
  activeStation: RadioStation,
  isPlaying: boolean,
  favorites: string[],
  onToggleFavorite: (stationId: string, e?: React.MouseEvent) => void,
  onSelectStation: (station: RadioStation, autoPlay?: boolean) => void
) {
  return topChannels.map((station, index) => {
    const isCurrent = station.id === activeStation.id;
    const isFav = favorites.includes(station.id);
    return (
      <div
        key={station.id}
        onClick={() => onSelectStation(station, true)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectStation(station, true);
          }
        }}
        className={`group flex flex-col justify-between gap-3 rounded-2xl border border-stone-900/15 dark:border-0 p-3 transition-all duration-300 cursor-pointer ${
          isCurrent
            ? 'bg-[#1f2428] text-[#f5efe6] dark:bg-white/15 dark:text-white shadow-md dark:shadow-[0_0_20px_rgba(255,255,255,0.15)]'
            : 'bg-[#f5efe6]/85 hover:bg-[#ebe1d3] dark:bg-white/[0.07] dark:hover:bg-white/[0.12] backdrop-blur-md shadow-xs dark:hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] text-[#1f2428] dark:text-zinc-200'
        }`}
      >
        <div className="flex items-start gap-2.5">
          <div className="relative w-11 h-11 rounded-lg overflow-hidden border border-stone-900/15 dark:border-white/15 bg-black shrink-0">
            <ResilientImage
              src={station.image}
              alt={station.imageAlt}
              title={station.name}
              fallbackGradient={station.fallbackGradient}
              className="w-full h-full object-cover"
            />
            <span className="absolute top-0 left-0 bg-black/80 text-[9px] font-mono font-bold text-[#FF5A1F] px-1 py-0.25 rounded-br tabular-nums">
              {String(index + 1).padStart(2, '0')}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <h5 className={`text-xs font-semibold leading-snug line-clamp-2 ${isCurrent ? 'text-[#f5efe6] dark:text-white' : 'text-[#1f2428] dark:text-white'}`}>
              {station.name}
            </h5>
            <p className={`mt-0.5 text-[10px] truncate ${isCurrent ? 'text-stone-300 dark:text-zinc-400' : 'text-[#374151] dark:text-zinc-400'}`}>
              {station.country}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-stone-900/15 dark:border-white/10 gap-2">
          <span className={`font-mono text-[10px] tabular-nums truncate ${isCurrent ? 'text-stone-300 dark:text-zinc-500' : 'text-[#4b5563] dark:text-zinc-500'}`}>
            {station.frequency}
          </span>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={(e) => onToggleFavorite(station.id, e)}
              aria-label={`Save ${station.name}`}
              className="w-6 h-6 rounded-md border border-stone-900/15 dark:border-white/15 bg-white/80 dark:bg-black flex items-center justify-center text-[#374151] hover:text-black dark:text-zinc-400 dark:hover:text-white cursor-pointer"
            >
              <Heart
                className={`w-3 h-3 ${
                  isFav ? 'fill-[#FF5A1F] text-[#FF5A1F]' : ''
                }`}
              />
            </button>

            <span
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold whitespace-nowrap ${
                isCurrent && isPlaying
                  ? 'bg-[#FF5A1F] text-black'
                  : 'bg-[#1f2428] text-[#f5efe6] dark:bg-white/10 dark:text-white group-hover:bg-[#FF5A1F] group-hover:text-black'
              }`}
            >
              <Play className="w-2.5 h-2.5 fill-current" />
              <span>{isCurrent && isPlaying ? 'Live' : 'Tune'}</span>
            </span>
          </div>
        </div>
      </div>
    );
  });
}

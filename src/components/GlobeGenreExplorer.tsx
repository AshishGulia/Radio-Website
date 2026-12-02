import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Globe2, Heart, Loader2, Play, Radio, X, Layers } from 'lucide-react';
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
  const [playingSongId, setPlayingSongId] = useState<string | null>(null);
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

  const handleToggleSongPreview = (song: TopSongEntry) => {
    if (!song.previewUrl) return;

    if (playingSongId === song.id) {
      previewAudioRef.current?.pause();
      setPlayingSongId(null);
      return;
    }

    if (!previewAudioRef.current) {
      const audio = new Audio();
      audio.volume = 0.75;
      audio.addEventListener('ended', () => setPlayingSongId(null));
      audio.addEventListener('error', () => setPlayingSongId(null));
      previewAudioRef.current = audio;
    }

    const audio = previewAudioRef.current;
    audio.pause();
    audio.src = song.previewUrl;
    setPlayingSongId(song.id);
    audio.play().catch(() => {
      setPlayingSongId(null);
    });
  };

  useEffect(() => {
    if (!selectedGenre) return;
    let isMounted = true;
    setIsLoadingChannels(true);
    setTopChannels([]);

    const loadTop50 = async () => {
      // Fetch top 50 worldwide channels by exact tag ordered by votes descending
      const primary = await fetchRadioBrowserStations({
        limit: 50,
        offset: 0,
        tag: selectedGenre.tag,
      });

      let merged = [...primary];

      // If strict tag yields fewer than 50 HTTPS channels, broaden via name search and deduplicate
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
    <div className="pt-8 border-t border-white/10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Worldwide Genres (A–Z)
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
            Click any genre thumbnail to open its Top 50 live channels worldwide, or explore live Top Songs charts on either side.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenTop100}
            className="inline-flex items-center gap-2 rounded-xl border-0 bg-slate-900 hover:bg-slate-800 text-white dark:bg-[#FF5A1F] dark:hover:bg-[#FF703D] dark:text-black px-4 py-2 text-xs font-semibold shadow-[0_6px_20px_rgba(0,0,0,0.12)] dark:shadow-[0_6px_20px_rgba(0,0,0,0.5)] transition-all cursor-pointer"
          >
            <Layers className="w-4 h-4" />
            <span>Top 100 Songs Explorer</span>
          </button>
          <div className="hidden sm:flex items-center gap-2 text-[11px] font-mono text-zinc-500 dark:text-zinc-400 whitespace-nowrap shrink-0">
            <span>{WORLD_GENRE_CATEGORIES.length} Genres</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#FF5A1F]">Top 50 Worldwide Each</span>
          </div>
        </div>
      </div>

      {/* Flanking Vertical Top Songs Columns (Left: Today / This Week / This Year, Right: Country / Particular Genre) + Center 8-Per-Row Genres Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-[248px_minmax(0,1fr)_248px] gap-4 items-stretch">
        {/* Left Vertical Column: Top Songs Today / This Week / This Year */}
        <div className="order-2 xl:order-1 min-w-0">
          <TopSongsSidebar
            variant="timeframe"
            playingSongId={playingSongId}
            onTogglePreview={handleToggleSongPreview}
          />
        </div>

        {/* Center: 8 Genres Per Row, Exactly 3 Rows Visible (~364px), Remaining Genres Revealed on Scroll Down */}
        <div className="order-1 xl:order-2 min-w-0 flex flex-col justify-between relative rounded-3xl border-0 bg-transparent shadow-none p-3 xl:h-[438px] transition-colors">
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
                  {/* Matching Real Genre Photograph */}
                  <ResilientImage
                    src={genre.image}
                    alt={genre.imageAlt}
                    title={genre.name}
                    fallbackGradient={genre.fallbackGradient}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />

                  {/* Tinted Gloss Scrim for Crisp Typography */}
                  <div
                    aria-hidden="true"
                    className={`absolute inset-0 bg-gradient-to-b ${genre.tintOverlay} z-10`}
                  />

                  {/* Top Specular Edge Reflection Bar */}
                  <div
                    aria-hidden="true"
                    className="absolute top-0 left-2 right-2 h-[1px] bg-gradient-to-r from-transparent via-white/75 to-transparent z-20 pointer-events-none"
                  />

                  {/* Bottom Label */}
                  <div className="relative z-20 h-full w-full p-2 flex flex-col justify-between">
                    <div className="flex justify-end">
                      <span className="text-[9px] font-mono uppercase tracking-wider text-white/80 bg-black/55 backdrop-blur-xs px-1.5 py-0.5 rounded border border-white/15">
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

          {/* Subtle Scroll-Down Cue Below the 3 Visible Rows */}
          <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-center gap-1.5 text-[11px] text-zinc-400">
            <ChevronDown className="w-3.5 h-3.5 text-[#FF5A1F]" />
            <span>Scroll down inside genres for rows 4–5 (A–Z)</span>
          </div>
        </div>

        {/* Right Vertical Column: Top Songs in Your Country / Particular Genre */}
        <div className="order-3 min-w-0">
          <TopSongsSidebar
            variant="context"
            selectedGenreId={chartGenreId}
            onChangeGenreId={setChartGenreId}
            playingSongId={playingSongId}
            onTogglePreview={handleToggleSongPreview}
          />
        </div>
      </div>

      {/* Top 50 Worldwide Channels Panel for Selected Genre */}
      {selectedGenre && (
        <div
          ref={channelsPanelRef}
          className="rounded-3xl border-0 bg-transparent p-5 sm:p-6 space-y-5 shadow-none"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div className="flex items-center gap-3.5">
              <div className="glossy-genre-btn w-12 h-12 rounded-xl shrink-0">
                <ResilientImage
                  src={selectedGenre.image}
                  alt={selectedGenre.imageAlt}
                  title={selectedGenre.name}
                  fallbackGradient={selectedGenre.fallbackGradient}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#FF5A1F]">
                  <Globe2 className="w-3.5 h-3.5" />
                  <span>Top 50 Worldwide Channels</span>
                </div>
                <h4 className="font-display text-lg sm:text-xl font-bold text-white">
                  {selectedGenre.name} Radio
                </h4>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {!isLoadingChannels && (
                <span className="font-mono text-xs text-zinc-400 tabular-nums">
                  {topChannels.length} Live Channels
                </span>
              )}
              <button
                type="button"
                onClick={() => setSelectedGenre(null)}
                aria-label="Close genre channels"
                className="inline-flex items-center gap-1 rounded-xl border-0 bg-white/[0.07] hover:bg-white/[0.14] backdrop-blur-md px-3 py-1.5 text-xs font-medium text-zinc-200 hover:text-white transition-all duration-300 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Close</span>
              </button>
            </div>
          </div>

          {isLoadingChannels ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-zinc-400">
              <Loader2 className="w-6 h-6 text-[#FF5A1F] animate-spin" />
              <p className="text-xs font-mono">
                Fetching Top 50 worldwide {selectedGenre.name} stations...
              </p>
            </div>
          ) : topChannels.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <Radio className="w-6 h-6 text-zinc-500 mx-auto" />
              <p className="text-sm text-zinc-300">
                No live HTTPS channels found for {selectedGenre.name} right now.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 max-h-[540px] overflow-y-auto dark-thin-scroll pr-1.5">
              {topChannels.map((station, index) => {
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
                    className={`group flex flex-col justify-between gap-3 rounded-2xl border-0 p-3 transition-all duration-300 cursor-pointer ${
                      isCurrent
                        ? 'bg-white/15 text-white shadow-[0_0_20px_rgba(255,255,255,0.15)]'
                        : 'bg-white/[0.07] hover:bg-white/[0.12] backdrop-blur-md hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] text-zinc-200'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="relative w-11 h-11 rounded-lg overflow-hidden border border-white/15 bg-black shrink-0">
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
                        <h5 className="text-xs font-semibold text-white leading-snug line-clamp-2">
                          {station.name}
                        </h5>
                        <p className="mt-0.5 text-[10px] text-zinc-400 truncate">
                          {station.country}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-white/10 gap-2">
                      <span className="font-mono text-[10px] text-zinc-500 tabular-nums truncate">
                        {station.frequency}
                      </span>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => onToggleFavorite(station.id, e)}
                          aria-label={`Save ${station.name}`}
                          className="w-6 h-6 rounded-md border border-white/15 bg-black flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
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
                              : 'bg-white/10 text-white group-hover:bg-[#FF5A1F] group-hover:text-black'
                          }`}
                        >
                          <Play className="w-2.5 h-2.5 fill-current" />
                          <span>{isCurrent && isPlaying ? 'Live' : 'Tune'}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

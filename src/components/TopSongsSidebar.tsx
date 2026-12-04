import { useEffect, useState } from 'react';
import { ExternalLink, Globe, Music2, Pause, Play, RefreshCw, TrendingUp, Volume2 } from 'lucide-react';
import { WORLD_GENRE_CATEGORIES } from '../data/genres';

export interface TopSongEntry {
  id: string;
  rank: number;
  title: string;
  artist: string;
  album: string;
  artwork: string;
  previewUrl: string | null;
  audioUrl?: string | null;
  youtubeId?: string | null;
  youtubeUrl?: string | null;
  externalUrl: string;
}

export interface CountryChartOption {
  code: string;
  name: string;
}

export const TOP_SONG_COUNTRIES: CountryChartOption[] = [
  { code: 'in', name: 'India' },
  { code: 'us', name: 'United States' },
  { code: 'gb', name: 'United Kingdom' },
  { code: 'jp', name: 'Japan' },
  { code: 'de', name: 'Germany' },
  { code: 'br', name: 'Brazil' },
  { code: 'ca', name: 'Canada' },
  { code: 'au', name: 'Australia' },
  { code: 'fr', name: 'France' },
  { code: 'kr', name: 'South Korea' },
  { code: 'mx', name: 'Mexico' },
  { code: 'es', name: 'Spain' },
  { code: 'it', name: 'Italy' },
  { code: 'nl', name: 'Netherlands' },
  { code: 'se', name: 'Sweden' },
  { code: 'ng', name: 'Nigeria' },
  { code: 'za', name: 'South Africa' },
  { code: 'ar', name: 'Argentina' },
  { code: 'id', name: 'Indonesia' },
  { code: 'ph', name: 'Philippines' },
  { code: 'tr', name: 'Turkey' },
  { code: 'pl', name: 'Poland' },
  { code: 'ie', name: 'Ireland' },
  { code: 'nz', name: 'New Zealand' },
  { code: 'sg', name: 'Singapore' },
  { code: 'ae', name: 'United Arab Emirates' },
  { code: 'sa', name: 'Saudi Arabia' },
  { code: 'pk', name: 'Pakistan' },
];

export function detectListenerCountryCode(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const tzMap: Array<[string, string]> = [
      ['Asia/Kolkata', 'in'],
      ['Asia/Calcutta', 'in'],
      ['America/New_York', 'us'],
      ['America/Chicago', 'us'],
      ['America/Denver', 'us'],
      ['America/Los_Angeles', 'us'],
      ['Europe/London', 'gb'],
      ['Asia/Tokyo', 'jp'],
      ['Europe/Berlin', 'de'],
      ['America/Sao_Paulo', 'br'],
      ['America/Toronto', 'ca'],
      ['America/Vancouver', 'ca'],
      ['Australia/', 'au'],
      ['Europe/Paris', 'fr'],
      ['Asia/Seoul', 'kr'],
      ['America/Mexico_City', 'mx'],
      ['Europe/Madrid', 'es'],
      ['Europe/Rome', 'it'],
      ['Europe/Amsterdam', 'nl'],
      ['Europe/Stockholm', 'se'],
      ['Africa/Lagos', 'ng'],
      ['Africa/Johannesburg', 'za'],
      ['America/Argentina', 'ar'],
      ['Asia/Jakarta', 'id'],
      ['Asia/Manila', 'ph'],
      ['Europe/Istanbul', 'tr'],
      ['Europe/Warsaw', 'pl'],
      ['Europe/Dublin', 'ie'],
      ['Pacific/Auckland', 'nz'],
      ['Asia/Singapore', 'sg'],
      ['Asia/Dubai', 'ae'],
      ['Asia/Riyadh', 'sa'],
      ['Asia/Karachi', 'pk'],
    ];
    for (const [prefix, code] of tzMap) {
      if (tz.startsWith(prefix)) return code;
    }

    const locale = navigator.language || '';
    const region = locale.split('-')[1]?.toLowerCase();
    if (region && TOP_SONG_COUNTRIES.some((c) => c.code === region)) {
      return region;
    }
  } catch {
    // Fallback below
  }
  return 'us';
}

interface TopSongsSidebarProps {
  variant: 'timeframe' | 'context';
  selectedGenreId?: string;
  onChangeGenreId?: (genreId: string) => void;
  playingSongId: string | null;
  onTogglePreview: (song: TopSongEntry) => void;
  fallbackBlockedIds?: Record<string, boolean>;
}

type TimeframeTab = 'today' | 'week' | 'year';
type ContextTab = 'country' | 'genre';

export function TopSongsSidebar({
  variant,
  selectedGenreId = 'pop',
  onChangeGenreId,
  playingSongId,
  onTogglePreview,
  fallbackBlockedIds = {},
}: TopSongsSidebarProps) {
  const [timeframeTab, setTimeframeTab] = useState<TimeframeTab>('today');
  const [contextTab, setContextTab] = useState<ContextTab>('country');
  const [countryCode, setCountryCode] = useState<string>(() => detectListenerCountryCode());
  const [localGenreId, setLocalGenreId] = useState<string>(selectedGenreId);
  const [songs, setSongs] = useState<TopSongEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasError, setHasError] = useState<boolean>(false);
  const [reloadNonce, setReloadNonce] = useState<number>(0);

  useEffect(() => {
    if (selectedGenreId) {
      setLocalGenreId(selectedGenreId);
    }
  }, [selectedGenreId]);

  const activeChart = variant === 'timeframe' ? timeframeTab : contextTab;

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();
    setIsLoading(true);
    setHasError(false);

    const params = new URLSearchParams({
      chart: activeChart,
      country: countryCode,
      genre: localGenreId,
    });

    fetch(`/api/top-songs?${params.toString()}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error('Chart fetch failed');
        return res.json();
      })
      .then((data) => {
        if (!isMounted) return;
        const list = Array.isArray(data?.songs) ? data.songs : [];
        setSongs(list);
        setIsLoading(false);
      })
      .catch((err) => {
        if (!isMounted || err?.name === 'AbortError') return;
        setSongs([]);
        setHasError(true);
        setIsLoading(false);
      });

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [activeChart, countryCode, localGenreId, reloadNonce]);

  const activeCountryName =
    TOP_SONG_COUNTRIES.find((c) => c.code === countryCode)?.name || 'United States';
  const activeGenreName =
    WORLD_GENRE_CATEGORIES.find((g) => g.id === localGenreId)?.name || 'Pop';

  const subtitle =
    variant === 'timeframe'
      ? timeframeTab === 'today'
        ? 'Global · Top Songs Today'
        : timeframeTab === 'week'
          ? 'Global · Top Songs This Week'
          : 'Global · Top Songs This Year'
      : contextTab === 'country'
        ? `In Your Country · ${activeCountryName}`
        : `Particular Genre · ${activeGenreName}`;

  return (
    <aside
      aria-label={variant === 'timeframe' ? 'Global Top Songs Charts' : 'Country and Genre Top Songs'}
      className="flex flex-col rounded-3xl border-0 bg-transparent shadow-none overflow-hidden transition-colors"
    >
      {/* Column Header with Uniform Aligned Levels */}
      <div className="px-3.5 pt-3 pb-2.5 border-b border-stone-900/15 dark:border-white/10 space-y-2 shrink-0">
        <div className="flex items-center justify-between gap-2 h-5">
          <div className="flex items-center gap-1.5 min-w-0">
            {variant === 'timeframe' ? (
              <TrendingUp className="w-3.5 h-3.5 text-[#FF5A1F] shrink-0" />
            ) : (
              <Globe className="w-3.5 h-3.5 text-[#FF5A1F] shrink-0" />
            )}
            <h4 className="font-display text-xs font-bold tracking-tight text-[#1f2428] dark:text-white truncate">
              {variant === 'timeframe' ? 'Top Songs' : 'Local & Genre Top'}
            </h4>
          </div>
          <span className="font-mono text-[10px] text-[#4b5563] dark:text-zinc-500 tabular-nums shrink-0">
            Top 20 · Audio Only
          </span>
        </div>

        {variant === 'timeframe' ? (
          <div className="space-y-1.5">
            <div
              role="tablist"
              aria-label="Top Songs Timeframe"
              className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-stone-900/5 dark:bg-white/[0.04] border border-stone-900/10 dark:border-white/10 h-[29px] items-center"
            >
              {(
                [
                  { id: 'today', label: 'Today' },
                  { id: 'week', label: 'This Week' },
                  { id: 'year', label: 'This Year' },
                ] as const
              ).map((tab) => {
                const active = timeframeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTimeframeTab(tab.id)}
                    className={`px-2 py-1 rounded-xl border-0 text-[10px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                      active
                        ? 'bg-[#1f2428] text-[#f5efe6] dark:bg-[#FF5A1F] dark:text-black shadow-[0_6px_20px_rgba(0,0,0,0.12)] dark:shadow-[0_6px_20px_rgba(0,0,0,0.5)]'
                        : 'bg-[#f5efe6]/90 hover:bg-[#ebe1d3] text-[#1f2428] dark:bg-[#0B0E14] dark:hover:bg-[#161B26] dark:text-white shadow-[0_6px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_6px_20px_rgba(0,0,0,0.5)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
            {/* Equal height spacer matching select dropdown height */}
            <div className="h-[29px]" aria-hidden="true" />
          </div>
        ) : (
          <div className="space-y-1.5">
            <div
              role="tablist"
              aria-label="Country or Genre Top Songs"
              className="grid grid-cols-2 gap-1.5 p-0.5 rounded-2xl bg-transparent border-0 h-[29px] items-center"
            >
              {(
                [
                  { id: 'country', label: 'Your Country' },
                  { id: 'genre', label: 'By Genre' },
                ] as const
              ).map((tab) => {
                const active = contextTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setContextTab(tab.id)}
                    className={`px-2 py-1 rounded-xl border-0 text-[10px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                      active
                        ? 'bg-[#1f2428] text-[#f5efe6] dark:bg-[#FF5A1F] dark:text-black shadow-[0_6px_20px_rgba(0,0,0,0.12)] dark:shadow-[0_6px_20px_rgba(0,0,0,0.5)]'
                        : 'bg-[#f5efe6]/90 hover:bg-[#ebe1d3] text-[#1f2428] dark:bg-[#0B0E14] dark:hover:bg-[#161B26] dark:text-white shadow-[0_6px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_6px_20px_rgba(0,0,0,0.5)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {contextTab === 'country' ? (
              <select
                aria-label="Select Country for Top Songs"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="w-full rounded-xl border border-stone-900/15 dark:border-0 bg-[#f5efe6]/90 dark:bg-white/[0.07] backdrop-blur-md px-2.5 py-1 text-[11px] font-semibold text-[#1f2428] dark:text-zinc-200 focus:ring-1 focus:ring-[#FF5A1F] focus:outline-none cursor-pointer h-[29px]"
              >
                {TOP_SONG_COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code} className="bg-[#f5efe6] dark:bg-black text-[#1f2428] dark:text-white">
                    {c.name}
                  </option>
                ))}
              </select>
            ) : (
              <select
                aria-label="Select Genre for Top Songs"
                value={localGenreId}
                onChange={(e) => {
                  setLocalGenreId(e.target.value);
                  onChangeGenreId?.(e.target.value);
                }}
                className="w-full rounded-xl border border-stone-900/15 dark:border-0 bg-[#f5efe6]/90 dark:bg-white/[0.07] backdrop-blur-md px-2.5 py-1 text-[11px] font-semibold text-[#1f2428] dark:text-zinc-200 focus:ring-1 focus:ring-[#FF5A1F] focus:outline-none cursor-pointer h-[29px]"
              >
                {WORLD_GENRE_CATEGORIES.map((g) => (
                  <option key={g.id} value={g.id} className="bg-[#f5efe6] dark:bg-black text-[#1f2428] dark:text-white">
                    {g.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

        <p className="text-[10px] text-[#374151] dark:text-zinc-400 truncate pt-1">{subtitle}</p>
      </div>

      {/* Scrollable Vertical Song List: Square Original Thumbnail + Play Triangle Overlay + 2x Row Spacing */}
      <div className="h-[420px] overflow-y-auto dark-thin-scroll divide-y divide-stone-900/10 dark:divide-white/[0.06]">
        {isLoading ? (
          <div className="p-3 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3.5 min-h-[88px] py-3">
                <div className="w-5 h-3.5 rounded bg-stone-900/10 dark:bg-white/10 animate-pulse shrink-0" />
                <div className="w-16 h-16 rounded-lg bg-stone-900/10 dark:bg-white/10 animate-pulse shrink-0" />
                <div className="flex-1 space-y-2 min-w-0">
                  <div className="h-3 w-3/4 rounded bg-stone-900/10 dark:bg-white/10 animate-pulse" />
                  <div className="h-2.5 w-1/2 rounded bg-stone-900/5 dark:bg-white/5 animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : hasError || songs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center p-5 text-center gap-2.5">
            <Music2 className="w-5 h-5 text-[#4b5563] dark:text-zinc-600" />
            <p className="text-xs text-[#374151] dark:text-zinc-400">
              {hasError ? 'Unable to load chart right now.' : 'No chart entries available.'}
            </p>
            <button
              type="button"
              onClick={() => setReloadNonce((n) => n + 1)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-900/20 dark:border-white/15 bg-[#f5efe6]/85 dark:bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-[#1f2428] dark:text-zinc-200 hover:border-stone-900/35 dark:hover:border-white/35 dark:hover:text-white transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Retry</span>
            </button>
          </div>
        ) : (
          songs.map((song) => {
            const isPreviewing = playingSongId === song.id;
            const isBlockedOrUnavailable = Boolean(fallbackBlockedIds[song.id]);
            const hasPlayableSource = Boolean(
              song.audioUrl || song.previewUrl || song.youtubeId || song.youtubeUrl || song.title
            );
            const ytMusicUrl =
              song.youtubeUrl ||
              (song.youtubeId
                ? `https://music.youtube.com/watch?v=${encodeURIComponent(song.youtubeId)}`
                : `https://music.youtube.com/search?q=${encodeURIComponent(`${song.title} ${song.artist}`)}`);

            return (
              <div
                key={song.id}
                className={`group flex items-center gap-3.5 px-3.5 py-3.5 min-h-[92px] transition-colors ${
                  isPreviewing ? 'bg-[#FF5A1F]/15 dark:bg-[#FF5A1F]/10' : 'hover:bg-stone-900/5 dark:hover:bg-white/[0.04]'
                }`}
              >
                {/* Rank */}
                <span
                  className={`w-5 text-right font-mono text-xs font-semibold tabular-nums shrink-0 ${
                    song.rank <= 3 || isPreviewing ? 'text-[#c2410c] dark:text-[#FF5A1F]' : 'text-[#4b5563] dark:text-zinc-500'
                  }`}
                >
                  {String(song.rank).padStart(2, '0')}
                </span>

                {/* Square Original Song Thumbnail with Little Play Triangle Logo on Top */}
                <button
                  type="button"
                  onClick={() => onTogglePreview(song)}
                  disabled={!hasPlayableSource}
                  aria-label={
                    isPreviewing
                      ? `Pause audio of ${song.title}`
                      : `Play audio of ${song.title}`
                  }
                  className={`relative w-16 h-16 aspect-square rounded-lg overflow-hidden border shrink-0 transition-all shadow-sm ${
                    isPreviewing
                      ? 'border-[#FF5A1F] ring-2 ring-[#FF5A1F]/50 shadow-[0_0_14px_rgba(255,90,31,0.45)]'
                      : 'border-stone-900/20 dark:border-white/15 group-hover:border-[#FF5A1F]'
                  } ${hasPlayableSource ? 'cursor-pointer' : 'cursor-default opacity-60'}`}
                >
                  <SongOriginalThumbnail
                    artwork={song.artwork}
                    title={song.title}
                    artist={song.artist}
                  />

                  {/* Subtle dark gradient scrim for crisp play triangle visibility */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-black/25 group-hover:bg-black/40 transition-colors"
                  />

                  {/* Little Play Triangle Logo on Top of Thumbnail */}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-0 flex items-center justify-center`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center transition-transform duration-200 group-hover:scale-110 shadow-md ${
                        isPreviewing
                          ? 'bg-[#FF5A1F] text-black'
                          : 'bg-black/70 text-white border border-white/30 group-hover:bg-[#FF5A1F] group-hover:text-black group-hover:border-transparent'
                      }`}
                    >
                      {isPreviewing ? (
                        <Pause className="w-3 h-3 fill-current" />
                      ) : (
                        <Play className="w-3 h-3 fill-current ml-0.5" />
                      )}
                    </span>
                  </span>
                </button>

                {/* Track Title, Artist & Active Audio Indicator */}
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <p
                      className={`text-xs sm:text-[13px] font-semibold leading-snug truncate ${
                        isPreviewing ? 'text-[#c2410c] dark:text-[#FF5A1F]' : 'text-[#1f2428] dark:text-zinc-100'
                      }`}
                      title={song.title}
                    >
                      {song.title}
                    </p>
                    {isPreviewing && (
                      <span className="inline-flex items-center gap-0.5 text-[9px] font-mono font-bold text-[#c2410c] dark:text-[#FF5A1F] shrink-0 animate-pulse">
                        <Volume2 className="w-2.5 h-2.5" />
                        <span>LIVE AUDIO</span>
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#374151] dark:text-zinc-400 truncate" title={song.artist}>
                    {song.artist}
                  </p>
                  {song.album && (
                    <p className="text-[10px] text-[#4b5563] dark:text-zinc-500 truncate" title={song.album}>
                      {song.album}
                    </p>
                  )}
                </div>

                {/* Subtle Fallback Button/Link when direct/hidden audio is blocked or for external YouTube Music listening */}
                {isBlockedOrUnavailable ? (
                  <a
                    href={ytMusicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Audio stream restricted — Open directly on YouTube Music"
                    className="inline-flex items-center gap-1 rounded-md border border-[#FF5A1F]/40 bg-[#FF5A1F]/15 px-2 py-0.5 text-[10px] font-semibold text-[#c2410c] dark:text-[#FF5A1F] hover:bg-[#FF5A1F] hover:text-black transition-colors shrink-0"
                  >
                    <span>YT Music</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                ) : (
                  <a
                    href={ytMusicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Listen to ${song.title} by ${song.artist} on YouTube Music`}
                    title="Open on YouTube Music"
                    className="p-1.5 rounded text-[#4b5563] hover:text-[#1f2428] dark:text-zinc-500 dark:hover:text-white transition-colors shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}

export function SongOriginalThumbnail({
  artwork,
  title,
  artist,
}: {
  artwork?: string | null;
  title: string;
  artist: string;
}) {
  const [resolvedUrl, setResolvedUrl] = useState<string>(artwork || '');
  const [failed, setFailed] = useState<boolean>(false);

  useEffect(() => {
    setFailed(false);
    if (artwork && artwork.trim().length > 0) {
      setResolvedUrl(artwork.trim());
      return;
    }

    let active = true;
    const term = `${title} ${artist}`.trim();
    if (!term) return;

    fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&limit=1`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        const found = data?.results?.[0]?.artworkUrl100;
        if (found) {
          setResolvedUrl(String(found).replace('100x100bb', '300x300bb'));
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [artwork, title, artist]);

  if (!resolvedUrl || failed) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-zinc-800 via-zinc-900 to-black flex items-center justify-center">
        <Music2 className="w-5 h-5 text-[#FF5A1F]/80" />
      </div>
    );
  }

  return (
    <img
      src={resolvedUrl}
      alt={`${title} by ${artist}`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover block"
    />
  );
}

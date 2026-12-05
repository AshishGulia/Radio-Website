import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Bookmark,
  Check,
  ChevronDown,
  Disc3,
  ExternalLink,
  ListMusic,
  ListPlus,
  Mic,
  Mic2,
  MoreHorizontal,
  Pause,
  Play,
  Radio,
  Search,
  SkipBack,
  SkipForward,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { ResilientImage } from './ResilientImage';
import { type RadioStation } from '../data/stations';

export interface SavedPlaylistSong {
  id: string;
  track: string;
  artist: string;
  stationName: string;
  stationId: string;
  thumbnail: string;
  savedAt: string;
}

interface ChannelPlayerSegmentProps {
  activeStation: RadioStation;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  favorites: string[];
  allStations: RadioStation[];
  onToggleFavorite: (stationId: string) => void;
  onSelectStation: (station: RadioStation, autoPlay?: boolean, stationList?: RadioStation[]) => void;
  streamTitle: string | null;
  isLiveSong: boolean;
  detectedArtist: string;
  detectedTrack: string;
  lyrics: string;
  isLoadingLyrics: boolean;
  onSearchLyrics: (artist: string, track: string) => void;
  savedPlaylist: SavedPlaylistSong[];
  onToggleSaveSong: (song: Omit<SavedPlaylistSong, 'savedAt'>) => void;
  onRemoveSavedSong: (songId: string) => void;
  activeSongOverride?: {
    title: string;
    artist: string;
    artwork?: string | null;
    album?: string;
  } | null;
  onPlaySavedSong?: (song: SavedPlaylistSong) => void;
  onSongIdentified?: (song: { title: string; artist: string; album?: string; coverUrl?: string }) => void;
}

/* Crisp custom brand marks for top streaming platforms */
function YouTubeMusicIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#FF0000" />
      <circle cx="12" cy="12" r="7.2" fill="none" stroke="#FFFFFF" strokeWidth="1.2" />
      <polygon points="10,8.5 16,12 10,15.5" fill="#FFFFFF" />
    </svg>
  );
}

function SpotifyIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#1DB954" />
      <path
        d="M6.8 9.6c3.2-1 7.6-.8 10.6.9M7.6 12.7c2.6-.8 6.1-.6 8.5.7M8.4 15.6c2-.6 4.7-.5 6.5.5"
        fill="none"
        stroke="#000000"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SoundCloudIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect width="24" height="24" rx="12" fill="#FF5500" />
      <path
        d="M5.5 15.5v-2.6M7.6 15.5v-4.2M9.7 15.5v-5.2M11.8 15.5V8.6c.7-.4 1.5-.6 2.3-.5 2 .2 3.4 1.8 3.4 3.7h.4c1.3 0 2.3 1 2.3 2.1 0 1-.8 1.6-2 1.6h-6.4z"
        fill="#FFFFFF"
        stroke="#FFFFFF"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AppleMusicIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#FA243C" />
      <path
        d="M15.8 6.8v7.6a2.1 2.1 0 1 1-1.3-1.9V9.2l-4.6 1v5.6a2.1 2.1 0 1 1-1.3-1.9V8.4l7.2-1.6z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function AmazonMusicIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#00A8E1" />
      <path
        d="M6.5 13.8c3.1 2.2 7.8 2.2 10.9 0M15.6 12.6l2.1.7-.7 2"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 10.5V7.8h1.8l1.2 1.8 1.2-1.8h1.8v2.7"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TidalIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#18181B" stroke="#FFFFFF" strokeOpacity="0.2" />
      <path
        d="M6.5 9.5L9 7l2.5 2.5L9 12 6.5 9.5zm5 0L14 7l2.5 2.5L14 12l-2.5-2.5zm5 0L19 7l2.5 2.5L19 12l-2.5-2.5zm-5 5L14 12l2.5 2.5L14 17l-2.5-2.5z"
        fill="#FFFFFF"
        transform="translate(-2, 0)"
      />
    </svg>
  );
}

function DeezerIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#A238FF" />
      <path
        d="M12 17.6c-3.8-2.4-6-4.7-6-7.3a3.3 3.3 0 0 1 6-1.9 3.3 3.3 0 0 1 6 1.9c0 2.6-2.2 4.9-6 7.3z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function JioSaavnIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#2BC5B4" />
      <path
        d="M7.5 14.5c1.5 1.7 4.2 1.9 6.2.5 1.8-1.2 2.4-3.7 1.3-5.6-1-1.7-3.4-2.1-5.1-1-1.1.7-1.6 2-1.2 3.2"
        fill="none"
        stroke="#041F1C"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ShazamIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#0088FF" />
      <path
        d="M9.6 10.6l2-2a2.5 2.5 0 0 1 3.5 3.5l-1.4 1.4M14.4 13.4l-2 2a2.5 2.5 0 0 1-3.5-3.5l1.4-1.4"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PandoraIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#3668FF" />
      <path
        d="M8.5 6.8h4.4c2.8 0 4.6 1.6 4.6 4.1 0 2.6-1.8 4.2-4.6 4.2h-1.8v2.6H8.5V6.8z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function GaanaIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#E72C30" />
      <path
        d="M15.8 11.8h-3.6v2h1.6a2.7 2.7 0 1 1-.6-3.7l1.5-1.5a4.8 4.8 0 1 0 1.1 3.2z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function ChannelPlayerSegment({
  activeStation,
  isPlaying,
  onTogglePlay,
  onPrev,
  onNext,
  favorites,
  allStations,
  onToggleFavorite,
  onSelectStation,
  streamTitle,
  isLiveSong,
  detectedArtist,
  detectedTrack,
  lyrics,
  isLoadingLyrics,
  onSearchLyrics,
  savedPlaylist,
  onToggleSaveSong,
  onRemoveSavedSong,
  activeSongOverride,
  onPlaySavedSong,
  onSongIdentified,
}: ChannelPlayerSegmentProps) {
  const [showMoreApps, setShowMoreApps] = useState(false);
  const [showCollectionDrawer, setShowCollectionDrawer] = useState(false);
  const [showPlaylistDrawer, setShowPlaylistDrawer] = useState(false);
  const [showManualLyricsSearch, setShowManualLyricsSearch] = useState(false);
  const [manualArtist, setManualArtist] = useState('');
  const [manualTrack, setManualTrack] = useState('');
  const [songArtwork, setSongArtwork] = useState<string | null>(null);
  const [showIdentifyModal, setShowIdentifyModal] = useState(false);

  const isChannelSaved = favorites.includes(activeStation.id);

  // Derive active song title and singer cleanly from activeSongOverride, live ICY metadata, or station fallback
  const displaySongName = useMemo(() => {
    if (activeSongOverride?.title) return activeSongOverride.title;
    if (isLiveSong && detectedTrack) return detectedTrack;
    if (streamTitle && streamTitle.trim().length > 2) return streamTitle.trim();
    return activeStation.showTitle || `${activeStation.genre} Live Session`;
  }, [activeSongOverride, isLiveSong, detectedTrack, streamTitle, activeStation]);

  const displaySingerName = useMemo(() => {
    if (activeSongOverride?.artist) return activeSongOverride.artist;
    if (isLiveSong && detectedArtist) return detectedArtist;
    return activeStation.host || activeStation.name;
  }, [activeSongOverride, isLiveSong, detectedArtist, activeStation]);

  // Fetch matching song album artwork via iTunes public search API when a live song is detected
  useEffect(() => {
    let active = true;
    if (activeSongOverride?.artwork) {
      setSongArtwork(activeSongOverride.artwork);
      return;
    }
    setSongArtwork(null);

    const term =
      activeSongOverride?.title && activeSongOverride?.artist
        ? `${activeSongOverride.artist} ${activeSongOverride.title}`
        : isLiveSong && detectedArtist && detectedTrack
          ? `${detectedArtist} ${detectedTrack}`
          : '';

    if (!term) return;

    fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&limit=1`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.results?.[0]?.artworkUrl100) return;
        const highRes = String(data.results[0].artworkUrl100).replace('100x100bb', '600x600bb');
        setSongArtwork(highRes);
      })
      .catch(() => {
        // Fallback smoothly to station artwork
      });

    return () => {
      active = false;
    };
  }, [activeSongOverride, isLiveSong, detectedArtist, detectedTrack]);

  const activeSongId = useMemo(() => {
    return `${displaySingerName.toLowerCase()}__${displaySongName.toLowerCase()}`.replace(/\s+/g, '-');
  }, [displaySingerName, displaySongName]);

  const isSongSaved = useMemo(
    () => savedPlaylist.some((item) => item.id === activeSongId),
    [savedPlaylist, activeSongId]
  );

  const encodedQuery = useMemo(() => {
    const raw =
      activeSongOverride?.title && activeSongOverride?.artist
        ? `${activeSongOverride.artist} ${activeSongOverride.title}`
        : isLiveSong && detectedArtist && detectedTrack
          ? `${detectedArtist} ${detectedTrack}`
          : `${displaySongName} ${displaySingerName}`;
    return encodeURIComponent(raw.trim());
  }, [activeSongOverride, isLiveSong, detectedArtist, detectedTrack, displaySongName, displaySingerName]);

  const primaryMusicApps = useMemo(
    () => [
      {
        name: 'YouTube Music',
        href: `https://music.youtube.com/search?q=${encodedQuery}`,
        icon: <YouTubeMusicIcon className="w-4 h-4 shrink-0" />,
      },
      {
        name: 'Spotify',
        href: `https://open.spotify.com/search/${encodedQuery}`,
        icon: <SpotifyIcon className="w-4 h-4 shrink-0" />,
      },
      {
        name: 'SoundCloud',
        href: `https://soundcloud.com/search?q=${encodedQuery}`,
        icon: <SoundCloudIcon className="w-4 h-4 shrink-0" />,
      },
    ],
    [encodedQuery]
  );

  const moreMusicApps = useMemo(
    () => [
      {
        name: 'Apple Music',
        href: `https://music.apple.com/us/search?term=${encodedQuery}`,
        icon: <AppleMusicIcon className="w-4 h-4 shrink-0" />,
      },
      {
        name: 'Amazon Music',
        href: `https://music.amazon.com/search/${encodedQuery}`,
        icon: <AmazonMusicIcon className="w-4 h-4 shrink-0" />,
      },
      {
        name: 'Tidal',
        href: `https://listen.tidal.com/search?q=${encodedQuery}`,
        icon: <TidalIcon className="w-4 h-4 shrink-0" />,
      },
      {
        name: 'Deezer',
        href: `https://www.deezer.com/search/${encodedQuery}`,
        icon: <DeezerIcon className="w-4 h-4 shrink-0" />,
      },
      {
        name: 'JioSaavn',
        href: `https://www.jiosaavn.com/search/song/${encodedQuery}`,
        icon: <JioSaavnIcon className="w-4 h-4 shrink-0" />,
      },
      {
        name: 'Gaana',
        href: `https://gaana.com/search/${encodedQuery}`,
        icon: <GaanaIcon className="w-4 h-4 shrink-0" />,
      },
      {
        name: 'Shazam',
        href: `https://www.shazam.com/search?q=${encodedQuery}`,
        icon: <ShazamIcon className="w-4 h-4 shrink-0" />,
      },
      {
        name: 'Pandora',
        href: `https://www.pandora.com/search/${encodedQuery}/all`,
        icon: <PandoraIcon className="w-4 h-4 shrink-0" />,
      },
    ],
    [encodedQuery]
  );

  const savedCollectionStations = useMemo(
    () => allStations.filter((st) => favorites.includes(st.id)),
    [allStations, favorites]
  );

  const handleManualLyricsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTrack.trim() && !manualArtist.trim()) return;
    onSearchLyrics(manualArtist.trim(), manualTrack.trim());
    setShowManualLyricsSearch(false);
  };

  return (
    <section
      aria-label="Channel Music Player Console"
      className="w-full rounded-3xl border-0 bg-transparent text-black dark:text-white shadow-none overflow-hidden"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-black/25 dark:divide-white/10 bg-transparent">
        {/* LEFT COLUMN: Small Box-Shaped Channel Thumbnail (Top-Left) + Save Channel in Collection */}
        <div className="lg:col-span-3 p-5 sm:p-6 flex flex-col justify-between gap-5 bg-transparent">
          <div className="space-y-4">
            <div className="flex items-start gap-3.5">
              {/* Small Box-Shaped Channel Thumbnail at Left Top */}
              <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-black/35 dark:border-0 bg-transparent shrink-0 shadow-none">
                <ResilientImage
                  src={activeStation.image}
                  alt={activeStation.imageAlt}
                  title={activeStation.name}
                  fallbackGradient={activeStation.fallbackGradient}
                  className="w-full h-full object-cover"
                />
                {isPlaying && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1 right-1 w-2 h-2 rounded-full bg-[#FF5A1F] shadow-[0_0_8px_#FF5A1F]"
                  />
                )}
              </div>

              {/* Channel Metadata */}
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-black dark:text-zinc-400">
                  <Radio className="w-3 h-3 text-black dark:text-[#FF5A1F] shrink-0" />
                  <span className="truncate">{isPlaying ? 'Live Channel' : 'Channel Standby'}</span>
                </div>
                <h2 className="font-display text-sm sm:text-base font-bold text-black dark:text-white leading-tight truncate">
                  {activeStation.name}
                </h2>
                <p className="text-xs font-medium text-[#111111] dark:text-zinc-400 truncate">
                  {activeStation.city}, {activeStation.country}
                </p>
                <p className="font-mono text-[11px] text-black dark:text-[#FF5A1F] font-bold tabular-nums">
                  {activeStation.frequency} · {activeStation.genre}
                </p>
              </div>
            </div>

            {/* Save Channel in Collection Button (Left Side Below Channel) */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => onToggleFavorite(activeStation.id)}
                className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all duration-300 cursor-pointer whitespace-nowrap ${
                  isChannelSaved
                    ? 'border border-black dark:border-0 bg-black/20 text-black hover:bg-black/30 dark:bg-white dark:text-black dark:hover:bg-zinc-200 shadow-sm'
                    : 'border border-black/45 dark:border-0 bg-[#f5efe6]/85 hover:bg-[#ebe1d3] dark:bg-white/[0.07] dark:hover:bg-white/[0.14] backdrop-blur-md text-black dark:text-white shadow-xs dark:hover:shadow-[0_0_20px_rgba(255,255,255,0.12)]'
                }`}
              >
                {isChannelSaved ? (
                  <>
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>Saved in Collection</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-3.5 h-3.5 shrink-0" />
                    <span>Save Channel in Collection</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowCollectionDrawer((prev) => !prev)}
                className="w-full flex items-center justify-between rounded-xl border border-black/45 dark:border-0 bg-[#f5efe6]/85 hover:bg-[#ebe1d3] dark:bg-white/[0.07] dark:hover:bg-white/[0.14] backdrop-blur-md px-3.5 py-2 text-xs font-bold text-black dark:text-zinc-200 dark:hover:text-white transition-all cursor-pointer shadow-xs"
              >
                <span className="truncate">My Channel Collection ({favorites.length})</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                    showCollectionDrawer ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showCollectionDrawer && (
                <div className="rounded-2xl border border-black/45 dark:border-0 bg-[#f5efe6]/90 dark:bg-transparent backdrop-blur-xl p-2 max-h-44 overflow-y-auto dark-thin-scroll space-y-1 shadow-xl dark:shadow-2xl">
                  {savedCollectionStations.length === 0 ? (
                    <p className="text-[11px] text-[#111111] dark:text-zinc-400 px-2 py-2 text-center">
                      No saved channels yet.
                    </p>
                  ) : (
                    savedCollectionStations.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => onSelectStation(st, true, savedCollectionStations)}
                        className={`w-full flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-all cursor-pointer ${
                          st.id === activeStation.id
                            ? 'border border-black dark:border-0 bg-black/20 text-black dark:bg-white/15 dark:text-white'
                            : 'hover:bg-black/10 text-black dark:hover:bg-white/[0.07] dark:text-zinc-300'
                        }`}
                      >
                        <div className="w-7 h-7 rounded-lg overflow-hidden border border-black/25 dark:border-0 bg-black/10 dark:bg-white/[0.07] shrink-0">
                          <ResilientImage
                            src={st.image}
                            alt={st.imageAlt}
                            title={st.name}
                            fallbackGradient={st.fallbackGradient}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold truncate">{st.name}</p>
                          <p className="text-[10px] text-[#111111] dark:text-zinc-400 truncate">{st.country}</p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Stream & Song Transport Controls inside Left Column */}
          <div className="pt-3 border-t border-black/25 dark:border-white/10 flex items-center justify-between gap-2">
            <span className="text-[11px] font-mono font-bold text-black dark:text-zinc-400 truncate">
              {activeSongOverride ? 'Top Song Stream' : activeStation.bitrate ? `${activeStation.bitrate} kbps` : 'HTTPS Stream'}
            </span>
            <div className="inline-flex items-center gap-1.5 shrink-0">
              {onPrev && (
                <button
                  type="button"
                  onClick={onPrev}
                  aria-label="Previous"
                  title="Previous channel / song"
                  className="inline-flex items-center justify-center rounded-xl border border-black/50 dark:border-0 bg-[#f5efe6]/90 hover:bg-white dark:bg-white/[0.07] dark:hover:bg-white/[0.14] backdrop-blur-md p-1.5 text-black dark:text-white transition-all cursor-pointer shadow-xs"
                >
                  <SkipBack className="w-3.5 h-3.5 fill-current" />
                </button>
              )}
              <button
                type="button"
                onClick={onTogglePlay}
                className="inline-flex items-center gap-1.5 rounded-xl border border-black/50 dark:border-0 bg-[#f5efe6]/90 hover:bg-white dark:bg-white/[0.07] dark:hover:bg-white/[0.14] backdrop-blur-md px-3 py-1.5 text-xs font-bold text-black dark:text-white transition-all duration-300 shadow-xs dark:hover:shadow-[0_0_20px_rgba(255,255,255,0.12)] cursor-pointer whitespace-nowrap shrink-0"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3 h-3 fill-current" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 fill-current" />
                    <span>Play</span>
                  </>
                )}
              </button>
              {onNext && (
                <button
                  type="button"
                  onClick={onNext}
                  aria-label="Next"
                  title="Next channel / song"
                  className="inline-flex items-center justify-center rounded-xl border border-black/50 dark:border-0 bg-[#f5efe6]/90 hover:bg-white dark:bg-white/[0.07] dark:hover:bg-white/[0.14] backdrop-blur-md p-1.5 text-black dark:text-white transition-all cursor-pointer shadow-xs"
                >
                  <SkipForward className="w-3.5 h-3.5 fill-current" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* CENTER COLUMN: Song Thumbnail + Song Name & Singer + Save to Playlist + Add to Music Apps */}
        <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col items-center justify-center text-center bg-transparent">
          {/* Center Song Thumbnail */}
          <div className="relative w-44 h-44 sm:w-48 sm:h-48 rounded-2xl overflow-hidden border border-black/35 dark:border-0 bg-[#f5efe6]/70 dark:bg-white/[0.07] backdrop-blur-md shadow-[0_12px_32px_rgba(0,0,0,0.22)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.4)]">
            <ResilientImage
              src={songArtwork || activeSongOverride?.artwork || activeStation.image}
              alt={`${displaySongName} by ${displaySingerName}`}
              title={displaySongName}
              fallbackGradient={activeStation.fallbackGradient}
              className="w-full h-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-tr from-black/45 via-transparent to-white/10 pointer-events-none"
            />
            {isPlaying && (
              <div className="absolute bottom-2.5 right-2.5 w-7 h-7 rounded-full bg-black/80 border border-white/20 flex items-center justify-center">
                <Disc3 className="w-4 h-4 text-[#FF5A1F] animate-spin" style={{ animationDuration: '5s' }} />
              </div>
            )}
          </div>

          {/* Song Name & Singer */}
          <div className="mt-4 w-full max-w-md space-y-1">
            <h3 className="font-display text-lg sm:text-xl font-bold text-black dark:text-white tracking-tight line-clamp-1">
              {displaySongName}
            </h3>
            <p className="text-xs sm:text-sm text-[#111111] dark:text-zinc-400 font-semibold line-clamp-1">
              {displaySingerName}
            </p>
          </div>

          {/* Save to Playlist Button */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() =>
                onToggleSaveSong({
                  id: activeSongId,
                  track: displaySongName,
                  artist: displaySingerName,
                  stationName: activeStation.name,
                  stationId: activeStation.id,
                  thumbnail: songArtwork || activeSongOverride?.artwork || activeStation.image,
                })
              }
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all duration-300 cursor-pointer whitespace-nowrap shrink-0 ${
                isSongSaved
                  ? 'border border-black dark:border-0 bg-black/20 text-black dark:bg-[#FF5A1F] dark:text-black hover:bg-black/30'
                  : 'border border-black/50 dark:border-0 bg-[#f5efe6]/90 hover:bg-white dark:bg-white/[0.07] dark:hover:bg-white/[0.14] backdrop-blur-md text-black dark:text-white shadow-xs dark:hover:shadow-[0_0_20px_rgba(255,255,255,0.12)]'
              }`}
            >
              {isSongSaved ? (
                <>
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>Saved to Playlist</span>
                </>
              ) : (
                <>
                  <ListPlus className="w-3.5 h-3.5 shrink-0" />
                  <span>Save to Playlist</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowPlaylistDrawer((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-black/45 dark:border-0 bg-[#f5efe6]/85 hover:bg-[#ebe1d3] dark:bg-white/[0.07] dark:hover:bg-white/[0.14] backdrop-blur-md px-3 py-2 text-xs font-bold text-black dark:text-zinc-200 dark:hover:text-white transition-all duration-300 cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
            >
              <ListMusic className="w-3.5 h-3.5 shrink-0" />
              <span>Playlist ({savedPlaylist.length})</span>
            </button>
          </div>

          {/* Collapsible Saved Playlist Drawer */}
          {showPlaylistDrawer && (
            <div className="mt-3 w-full max-w-md rounded-2xl border border-black/45 dark:border-0 bg-[#f5efe6]/90 dark:bg-transparent backdrop-blur-xl p-3 text-left shadow-xl dark:shadow-2xl">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-black/25 dark:border-white/10">
                <span className="text-[11px] font-bold uppercase tracking-wider text-black dark:text-zinc-300">
                  Saved Songs ({savedPlaylist.length})
                </span>
                <button
                  type="button"
                  onClick={() => setShowPlaylistDrawer(false)}
                  aria-label="Close playlist"
                  className="text-black dark:text-zinc-400 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="max-h-36 overflow-y-auto dark-thin-scroll space-y-1.5">
                {savedPlaylist.length === 0 ? (
                  <p className="text-xs text-[#111111] dark:text-zinc-400 py-3 text-center">
                    Click &ldquo;Save to Playlist&rdquo; to bookmark tracks you hear live.
                  </p>
                ) : (
                  savedPlaylist.map((song) => (
                    <div
                      key={song.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-black/25 dark:border-0 bg-white/70 dark:bg-white/[0.07] backdrop-blur-md px-2.5 py-1.5"
                    >
                      <button
                        type="button"
                        onClick={() => onPlaySavedSong?.(song)}
                        className="min-w-0 flex-1 text-left cursor-pointer hover:opacity-80"
                        title={`Play ${song.track} by ${song.artist}`}
                      >
                        <p className="text-xs font-bold text-black dark:text-white truncate">{song.track}</p>
                        <p className="text-[10px] text-[#111111] dark:text-zinc-400 truncate">
                          {song.artist} · {song.stationName}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveSavedSong(song.id)}
                        aria-label={`Remove ${song.track}`}
                        className="text-black hover:text-red-700 dark:text-zinc-400 dark:hover:text-red-400 p-1 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Add this song to playlist: YouTube Music, Spotify, SoundCloud + More Famous Apps */}
          <div className="mt-5 pt-4 border-t border-black/25 dark:border-white/10 w-full max-w-md space-y-2.5">
            <p className="text-[11px] uppercase tracking-wider font-bold text-black dark:text-zinc-400">
              Add this song to playlist
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {primaryMusicApps.map((app) => (
                <a
                  key={app.name}
                  href={app.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`Open "${displaySongName}" in ${app.name}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-black/45 dark:border-0 bg-[#f5efe6]/85 hover:bg-[#ebe1d3] dark:bg-white/[0.07] dark:hover:bg-white/[0.14] backdrop-blur-md px-3 py-1.5 text-xs font-bold text-black dark:text-zinc-100 dark:hover:text-white transition-all duration-300 shadow-xs dark:hover:shadow-[0_0_20px_rgba(255,255,255,0.12)] whitespace-nowrap shrink-0"
                >
                  {app.icon}
                  <span>{app.name}</span>
                  <ExternalLink className="w-3 h-3 text-black dark:text-zinc-400 shrink-0" />
                </a>
              ))}

              <button
                type="button"
                onClick={() => setShowMoreApps((prev) => !prev)}
                aria-expanded={showMoreApps}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all duration-300 cursor-pointer whitespace-nowrap shrink-0 ${
                  showMoreApps
                    ? 'border border-black dark:border-0 bg-black/20 text-black dark:bg-[#FF5A1F]'
                    : 'border border-black/45 dark:border-0 bg-[#f5efe6]/85 hover:bg-[#ebe1d3] dark:bg-white/[0.07] dark:hover:bg-white/[0.14] backdrop-blur-md text-black dark:text-zinc-200 dark:hover:text-white shadow-xs'
                }`}
              >
                <MoreHorizontal className="w-3.5 h-3.5 shrink-0" />
                <span>More</span>
              </button>
            </div>

            {showMoreApps && (
              <div className="rounded-2xl border border-black/45 dark:border-0 bg-[#f5efe6]/90 dark:bg-transparent backdrop-blur-xl p-3 mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2 text-left shadow-xl dark:shadow-2xl">
                {moreMusicApps.map((app) => (
                  <a
                    key={app.name}
                    href={app.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Connect "${displaySongName}" on ${app.name}`}
                    className="flex items-center gap-2 rounded-xl border border-black/30 dark:border-0 bg-white/80 hover:bg-white dark:bg-white/[0.07] dark:hover:bg-white/[0.14] backdrop-blur-md px-2.5 py-2 text-[11px] font-bold text-black dark:text-zinc-200 dark:hover:text-white transition-all duration-300"
                  >
                    {app.icon}
                    <span className="truncate">{app.name}</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Live Lyrics Segment */}
        <div className="lg:col-span-4 p-5 sm:p-6 flex flex-col bg-transparent min-h-[340px] lg:min-h-[420px]">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-black/25 dark:border-white/10">
            <div className="flex items-center gap-2 min-w-0">
              <Mic2 className="w-4 h-4 text-black dark:text-[#FF5A1F] shrink-0" />
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-black dark:text-white truncate">
                Lyrics
              </h3>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowIdentifyModal(true)}
                className="inline-flex items-center gap-1 rounded-xl border border-black/45 dark:border-0 bg-[#f5efe6]/85 hover:bg-[#ebe1d3] dark:bg-white/[0.07] dark:hover:bg-white/[0.14] backdrop-blur-md px-2.5 py-1.5 text-xs font-bold text-black dark:text-zinc-200 dark:hover:text-[#FF5A1F] transition-all duration-300 cursor-pointer whitespace-nowrap shadow-xs"
                title="Shazam-style Song Identification"
              >
                <Sparkles className="w-3.5 h-3.5 text-black dark:text-[#FF5A1F] shrink-0" />
                <span className="hidden sm:inline">Identify</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowManualLyricsSearch((prev) => !prev);
                  if (!manualTrack && isLiveSong && detectedTrack) setManualTrack(detectedTrack);
                  if (!manualArtist && isLiveSong && detectedArtist) setManualArtist(detectedArtist);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-black/45 dark:border-0 bg-[#f5efe6]/85 hover:bg-[#ebe1d3] dark:bg-white/[0.07] dark:hover:bg-white/[0.14] backdrop-blur-md px-3 py-1.5 text-xs font-bold text-black dark:text-zinc-200 dark:hover:text-white transition-all duration-300 cursor-pointer whitespace-nowrap shadow-xs"
              >
                <Search className="w-3 h-3 shrink-0" />
                <span>Find Lyrics</span>
              </button>
            </div>
          </div>

          {showManualLyricsSearch && (
            <form
              onSubmit={handleManualLyricsSubmit}
              className="mt-3 p-3 rounded-2xl border border-black/45 dark:border-0 bg-[#f5efe6]/90 dark:bg-transparent backdrop-blur-xl space-y-2 shadow-xl"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={manualTrack}
                  onChange={(e) => setManualTrack(e.target.value)}
                  placeholder="Song name..."
                  className="w-full rounded-xl border border-black/35 dark:border-0 bg-white/85 dark:bg-white/[0.07] backdrop-blur-md px-2.5 py-1.5 text-xs text-black dark:text-white placeholder:text-black/65 dark:placeholder:text-zinc-400 focus:ring-1 focus:ring-black dark:focus:ring-[#FF5A1F] focus:outline-none"
                />
                <input
                  type="text"
                  value={manualArtist}
                  onChange={(e) => setManualArtist(e.target.value)}
                  placeholder="Singer / artist..."
                  className="w-full rounded-xl border border-black/35 dark:border-0 bg-white/85 dark:bg-white/[0.07] backdrop-blur-md px-2.5 py-1.5 text-xs text-black dark:text-white placeholder:text-black/65 dark:placeholder:text-zinc-400 focus:ring-1 focus:ring-black dark:focus:ring-[#FF5A1F] focus:outline-none"
                />
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowManualLyricsSearch(false)}
                  className="text-[11px] font-bold text-black dark:text-zinc-400 dark:hover:text-white px-2 py-1 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl border border-black dark:border-0 bg-[#f5efe6] hover:bg-white dark:bg-[#FF5A1F] px-3 py-1 text-[11px] font-bold text-black cursor-pointer"
                >
                  Load Lyrics
                </button>
              </div>
            </form>
          )}

          {/* Lyrics Viewport */}
          <div className="mt-3 flex-1 max-h-[340px] overflow-y-auto dark-thin-scroll pr-2">
            {isLoadingLyrics ? (
              <div className="space-y-2.5 py-4">
                <div className="h-3 w-3/4 rounded bg-black/20 dark:bg-white/10 animate-pulse" />
                <div className="h-3 w-5/6 rounded bg-black/20 dark:bg-white/10 animate-pulse" />
                <div className="h-3 w-2/3 rounded bg-black/20 dark:bg-white/10 animate-pulse" />
                <div className="h-3 w-4/5 rounded bg-black/20 dark:bg-white/10 animate-pulse" />
                <p className="pt-2 text-xs font-medium text-black dark:text-zinc-400">Syncing live track lyrics...</p>
              </div>
            ) : lyrics ? (
              <div className="space-y-3">
                {(detectedTrack || manualTrack) && (
                  <p className="text-[11px] font-mono text-black dark:text-[#FF5A1F] font-bold uppercase tracking-wide">
                    {detectedTrack || manualTrack}
                    {(detectedArtist || manualArtist) ? ` — ${detectedArtist || manualArtist}` : ''}
                  </p>
                )}
                <p className="text-sm leading-7 text-black dark:text-zinc-200 whitespace-pre-line font-medium">
                  {lyrics}
                </p>
              </div>
            ) : (
              <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center px-4 space-y-3">
                <Mic2 className="w-7 h-7 text-black dark:text-zinc-500" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-black dark:text-zinc-300">
                    {isPlaying
                      ? 'Listening for live song lyrics'
                      : 'Press Play to sync live lyrics'}
                  </p>
                  <p className="text-xs font-medium text-[#111111] dark:text-zinc-400 max-w-xs leading-relaxed">
                    Lyrics appear automatically when the broadcast sends track &amp; singer metadata, or you can search any song directly.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowManualLyricsSearch(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-black/45 dark:border-0 bg-[#f5efe6]/85 hover:bg-[#ebe1d3] dark:bg-white/[0.07] dark:hover:bg-white/[0.14] backdrop-blur-md px-3 py-1.5 text-xs font-bold text-black dark:text-zinc-200 dark:hover:text-[#FF5A1F] transition-all duration-300 shadow-xs dark:hover:shadow-[0_0_20px_rgba(255,255,255,0.12)] cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Search Song Lyrics</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <IdentifySongModal
        isOpen={showIdentifyModal}
        onClose={() => setShowIdentifyModal(false)}
        activeStation={activeStation}
        onSongIdentified={(song) => {
          onSongIdentified?.(song);
        }}
      />
    </section>
  );
}

function IdentifySongModal({
  isOpen,
  onClose,
  activeStation,
  onSongIdentified,
}: {
  isOpen: boolean;
  onClose: () => void;
  activeStation: RadioStation;
  onSongIdentified: (song: { title: string; artist: string; album?: string; coverUrl?: string }) => void;
}) {
  const [isIdentifying, setIsIdentifying] = useState(false);
  const [identifyMode, setIdentifyMode] = useState<'stream' | 'mic' | null>(null);
  const [countdown, setCountdown] = useState(6);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resultSong, setResultSong] = useState<{ title: string; artist: string; album?: string; coverUrl?: string } | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setIsIdentifying(false);
      setIdentifyMode(null);
      setCountdown(6);
      setErrorMsg(null);
      setResultSong(null);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, [isOpen]);

  const handleIdentifyStream = async () => {
    setIsIdentifying(true);
    setIdentifyMode('stream');
    setErrorMsg(null);
    setResultSong(null);
    try {
      const res = await fetch('/api/identify-song', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ streamUrl: activeStation.url_resolved }),
      });
      const data = await res.json();
      if (data && data.success) {
        const song = {
          title: data.title,
          artist: data.artist,
          album: data.album,
          coverUrl: data.coverUrl,
        };
        setResultSong(song);
        onSongIdentified(song);
      } else {
        setErrorMsg(data?.error || 'No match found for this stream.');
      }
    } catch {
      setErrorMsg('Network error while identifying stream.');
    } finally {
      setIsIdentifying(false);
    }
  };

  const handleIdentifyMic = async () => {
    setIsIdentifying(true);
    setIdentifyMode('mic');
    setErrorMsg(null);
    setResultSong(null);
    setCountdown(6);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      const chunks: Blob[] = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onloadend = async () => {
          const base64data = reader.result as string;
          try {
            const res = await fetch('/api/identify-song', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ audioBase64: base64data }),
            });
            const data = await res.json();
            if (data && data.success) {
              const song = {
                title: data.title,
                artist: data.artist,
                album: data.album,
                coverUrl: data.coverUrl,
              };
              setResultSong(song);
              onSongIdentified(song);
            } else {
              setErrorMsg(data?.error || 'No match found from audio sample.');
            }
          } catch {
            setErrorMsg('Failed to send recorded audio sample.');
          } finally {
            setIsIdentifying(false);
          }
        };
      };

      mediaRecorder.start();

      let timeLeft = 6;
      timerRef.current = window.setInterval(() => {
        timeLeft -= 1;
        setCountdown(timeLeft);
        if (timeLeft <= 0) {
          if (timerRef.current) clearInterval(timerRef.current);
          if (mediaRecorder.state === 'recording') {
            mediaRecorder.stop();
          }
        }
      }, 1000);
    } catch {
      setIsIdentifying(false);
      setErrorMsg('Microphone permission denied or unavailable.');
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Identify Song (Shazam-style)"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
    >
      <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#030408]/95 backdrop-blur-2xl p-6 sm:p-7 space-y-6 shadow-[0_24px_80px_rgba(0,0,0,0.8)] text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#0088FF]/20 border border-[#0088FF]/40 flex items-center justify-center text-[#0088FF]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-white tracking-tight">
                Identify Song
              </h3>
              <p className="text-[11px] text-zinc-400">Shazam-style Audio Recognition</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {resultSong ? (
          <div className="space-y-4 text-center py-3">
            <div className="relative w-24 h-24 mx-auto rounded-2xl overflow-hidden border border-white/20 shadow-lg">
              <ResilientImage
                src={resultSong.coverUrl || activeStation.image}
                alt={resultSong.title}
                title={resultSong.title}
                fallbackGradient={activeStation.fallbackGradient}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold uppercase tracking-wider">
                <Check className="w-3 h-3" /> Song Identified
              </span>
              <h4 className="font-display text-lg font-bold text-white tracking-tight">
                {resultSong.title}
              </h4>
              <p className="text-xs font-semibold text-zinc-300">{resultSong.artist}</p>
              {resultSong.album && <p className="text-[11px] text-zinc-500">{resultSong.album}</p>}
            </div>
            <p className="text-xs text-[#0088FF] font-medium pt-1">
              Successfully synced with Now Playing &amp; Lyrics!
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-[#0088FF] hover:bg-[#0077EE] px-5 py-2.5 text-xs font-bold text-white transition-colors cursor-pointer shadow-[0_0_20px_rgba(0,136,255,0.4)]"
              >
                Done &amp; View Lyrics
              </button>
            </div>
          </div>
        ) : isIdentifying ? (
          <div className="py-8 text-center space-y-6">
            <div className="relative w-28 h-28 mx-auto flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-2 border-[#0088FF]/30 animate-ping" />
              <div className="absolute inset-2 rounded-full border-2 border-[#0088FF]/60 animate-pulse" />
              <div className="relative w-16 h-16 rounded-full bg-[#0088FF] flex items-center justify-center text-white shadow-[0_0_30px_rgba(0,136,255,0.7)]">
                <Mic className="w-8 h-8 animate-bounce" />
              </div>
            </div>
            <div className="space-y-1.5">
              <h4 className="text-sm font-bold text-white tracking-wide">
                {identifyMode === 'mic' ? `Listening via Microphone (${countdown}s)...` : 'Analyzing Live Stream...'}
              </h4>
              <p className="text-xs text-zinc-400 max-w-xs mx-auto">
                {identifyMode === 'mic'
                  ? 'Capturing audio fingerprint to match against global music database.'
                  : `Connecting to stream of ${activeStation.name}...`}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/30 text-xs text-red-200">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3">
              <button
                type="button"
                onClick={handleIdentifyStream}
                className="w-full flex items-center gap-3.5 p-4 rounded-2xl border border-white/10 bg-white/[0.05] hover:bg-white/[0.1] transition-all text-left cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#FF5A1F]/20 border border-[#FF5A1F]/40 flex items-center justify-center text-[#FF5A1F] shrink-0 group-hover:scale-105 transition-transform">
                  <Radio className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-bold text-white">Identify Current Stream</h4>
                  <p className="text-xs text-zinc-400 truncate">
                    Detect playing track from active station: {activeStation.name}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={handleIdentifyMic}
                className="w-full flex items-center gap-3.5 p-4 rounded-2xl border border-white/10 bg-white/[0.05] hover:bg-white/[0.1] transition-all text-left cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#0088FF]/20 border border-[#0088FF]/40 flex items-center justify-center text-[#0088FF] shrink-0 group-hover:scale-105 transition-transform">
                  <Activity className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-bold text-white">Listen via Mic (6s Sample)</h4>
                  <p className="text-xs text-zinc-400 truncate">
                    Record surrounding audio via microphone to identify song
                  </p>
                </div>
              </button>
            </div>

            <p className="text-[11px] text-zinc-500 text-center leading-relaxed">
              Powered by audio fingerprint matching and global track recognition.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

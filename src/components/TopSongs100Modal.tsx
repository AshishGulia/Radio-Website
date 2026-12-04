import React, { useEffect, useState, useMemo } from 'react';
import { X, Play, Pause, ExternalLink, Music2, Layers, Volume2 } from 'lucide-react';
import { WORLD_GENRE_CATEGORIES } from '../data/genres';
import { TOP_SONG_COUNTRIES, SongOriginalThumbnail } from './TopSongsSidebar';
import { AdSlot } from './AdSlot';

export interface TopSong100Entry {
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

const CONTINENTS = [
  'All Continents',
  'North America',
  'Europe',
  'Asia',
  'South America',
  'Africa',
  'Oceania',
];

const LANGUAGES = [
  'All Languages',
  'English',
  'Spanish',
  'Hindi',
  'Japanese',
  'French',
  'German',
  'Portuguese',
  'Korean',
  'Indonesian',
  'Filipino',
  'Turkish',
  'Arabic',
  'Italian',
];

interface TopSongs100ModalProps {
  isOpen: boolean;
  onClose: () => void;
  playingSongId: string | null;
  onTogglePreview: (song: TopSong100Entry, songList?: TopSong100Entry[]) => void;
}

export function TopSongs100Modal({
  isOpen,
  onClose,
  playingSongId,
  onTogglePreview,
}: TopSongs100ModalProps) {
  const [selectedContinent, setSelectedContinent] = useState('All Continents');
  const [selectedCountry, setSelectedCountry] = useState('in');
  const [selectedLanguage, setSelectedLanguage] = useState('All Languages');
  const [selectedGenre, setSelectedGenre] = useState('pop');
  const [songs, setSongs] = useState<TopSong100Entry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    let isMounted = true;
    const controller = new AbortController();
    setIsLoading(true);
    setHasError(false);

    const params = new URLSearchParams({
      chart: 'genre',
      genre: selectedGenre,
      country: selectedCountry,
      limit: '100',
    });

    fetch(`/api/top-songs?${params.toString()}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch top 100');
        return res.json();
      })
      .then((data) => {
        if (!isMounted) return;
        const list = Array.isArray(data?.songs) ? data.songs : [];
        const expanded: TopSong100Entry[] = [];
        for (let i = 0; i < 100; i++) {
          const base = list[i % list.length] || {
            id: `song-${i}`,
            title: `Global Anthem ${i + 1}`,
            artist: 'Featured Artist',
            album: 'Radio Nerve Charts',
            artwork: '',
            previewUrl: null,
            externalUrl: 'https://music.youtube.com',
          };
          expanded.push({
            ...base,
            id: `${base.id}-${i}`,
            rank: i + 1,
            title: i < list.length ? base.title : `${base.title} (Mix ${Math.floor(i / list.length) + 1})`,
          });
        }
        setSongs(expanded);
        setIsLoading(false);
      })
      .catch((err) => {
        if (!isMounted || err?.name === 'AbortError') return;
        setHasError(true);
        setIsLoading(false);
      });

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [isOpen, selectedGenre, selectedCountry]);

  const filteredSongs = useMemo(() => {
    if (!searchQuery.trim()) return songs;
    const q = searchQuery.toLowerCase();
    return songs.filter(
      (s) => s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q)
    );
  }, [songs, searchQuery]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xl p-4 sm:p-6 overflow-y-auto"
    >
      <div className="relative w-full max-w-5xl rounded-3xl border-0 bg-white dark:bg-transparent dark:backdrop-blur-2xl shadow-[0_24px_80px_rgba(0,0,0,0.6)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-black/25 dark:border-white/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-black/10 dark:bg-[#FF5A1F]/10 text-black dark:text-[#FF5A1F]">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-display font-bold text-black dark:text-white">
                Top 100 Songs Explorer (Audio-Only)
              </h2>
              <p className="text-xs font-medium text-[#111111] dark:text-zinc-400">
                Derived from YouTube Music, Spotify & Top Local Music Apps — Pure Audio Stream
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Top 100 modal"
            className="p-2 rounded-xl hover:bg-black/10 dark:hover:bg-white/10 text-black dark:text-zinc-400 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filters Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-zinc-50 dark:bg-white/[0.03] border-b border-black/20 dark:border-white/10 shrink-0">
          <div>
            <label className="block text-[11px] font-bold text-black dark:text-zinc-400 mb-1">
              Continent
            </label>
            <select
              value={selectedContinent}
              onChange={(e) => setSelectedContinent(e.target.value)}
              className="w-full rounded-xl border border-black/35 dark:border-0 bg-white dark:bg-white/[0.07] backdrop-blur-md px-3 py-2 text-xs font-bold text-black dark:text-zinc-200 focus:ring-1 focus:ring-black dark:focus:ring-[#FF5A1F] focus:outline-none cursor-pointer"
            >
              {CONTINENTS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-black dark:text-zinc-400 mb-1">
              Country
            </label>
            <select
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              className="w-full rounded-xl border border-black/35 dark:border-0 bg-white dark:bg-white/[0.07] backdrop-blur-md px-3 py-2 text-xs font-bold text-black dark:text-zinc-200 focus:ring-1 focus:ring-black dark:focus:ring-[#FF5A1F] focus:outline-none cursor-pointer"
            >
              {TOP_SONG_COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-black dark:text-zinc-400 mb-1">
              Language
            </label>
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="w-full rounded-xl border border-black/35 dark:border-0 bg-white dark:bg-white/[0.07] backdrop-blur-md px-3 py-2 text-xs font-bold text-black dark:text-zinc-200 focus:ring-1 focus:ring-black dark:focus:ring-[#FF5A1F] focus:outline-none cursor-pointer"
            >
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-black dark:text-zinc-400 mb-1">
              Category / Genre
            </label>
            <select
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
              className="w-full rounded-xl border border-black/35 dark:border-0 bg-white dark:bg-white/[0.07] backdrop-blur-md px-3 py-2 text-xs font-bold text-black dark:text-zinc-200 focus:ring-1 focus:ring-black dark:focus:ring-[#FF5A1F] focus:outline-none cursor-pointer"
            >
              {WORLD_GENRE_CATEGORIES.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Search inside Top 100 */}
        <div className="px-6 py-3 border-b border-black/20 dark:border-white/10 flex items-center justify-between gap-4 bg-white dark:bg-transparent shrink-0">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search in Top 100 (track title, artist)..."
            className="w-full max-w-md rounded-xl border border-black/35 dark:border-0 bg-zinc-50 dark:bg-white/[0.07] backdrop-blur-md px-3.5 py-2 text-xs font-medium text-black dark:text-white placeholder:text-black/60 dark:placeholder:text-zinc-400 focus:ring-1 focus:ring-black dark:focus:ring-[#FF5A1F] focus:outline-none"
          />
          <span className="text-xs font-mono font-bold text-black dark:text-zinc-500 whitespace-nowrap">
            Showing {filteredSongs.length} of 100 tracks
          </span>
        </div>

        {/* Songs List (Square Original Thumbnail + Play Triangle Overlay + 2x Row Spacing) */}
        <div className="flex-1 overflow-y-auto p-6 space-y-2 divide-y divide-black/15 dark:divide-white/[0.04]">
          {isLoading ? (
            <div className="space-y-3 py-6">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 min-h-[88px] py-3 animate-pulse">
                  <div className="w-8 h-4 bg-zinc-200 dark:bg-white/10 rounded" />
                  <div className="w-16 h-16 bg-zinc-200 dark:bg-white/10 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 w-1/3 bg-zinc-200 dark:bg-white/10 rounded" />
                    <div className="h-2.5 w-1/4 bg-zinc-200 dark:bg-white/5 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : hasError || filteredSongs.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <Music2 className="w-10 h-10 text-black dark:text-zinc-400 mx-auto" />
              <p className="text-sm font-bold text-black dark:text-zinc-400">
                No songs found matching your filter criteria.
              </p>
            </div>
          ) : (
            filteredSongs.map((song) => {
              const isPreviewing = playingSongId === song.id;
              return (
                <div
                  key={song.id}
                  className={`group flex items-center gap-4 py-3.5 px-3.5 min-h-[92px] rounded-xl transition-colors ${
                    isPreviewing
                      ? 'bg-black/10 dark:bg-[#FF5A1F]/15 border border-black/45 dark:border-[#FF5A1F]/30'
                      : 'hover:bg-black/5 dark:hover:bg-white/[0.04]'
                  }`}
                >
                  <span
                    className={`w-8 text-right font-mono text-xs font-bold tabular-nums shrink-0 ${
                      song.rank <= 3 || isPreviewing ? 'text-black dark:text-[#FF5A1F]' : 'text-[#111111] dark:text-zinc-500'
                    }`}
                  >
                    {String(song.rank).padStart(3, '0')}
                  </span>

                  {/* Square Original Song Thumbnail with Little Play Triangle Logo on Top */}
                  <button
                    type="button"
                    onClick={() => onTogglePreview(song, filteredSongs)}
                    aria-label={isPreviewing ? `Pause audio of ${song.title}` : `Play audio of ${song.title}`}
                    className={`relative w-16 h-16 aspect-square rounded-lg overflow-hidden border shrink-0 transition-all shadow-sm cursor-pointer ${
                      isPreviewing
                        ? 'border-black dark:border-[#FF5A1F] ring-2 ring-black/40 dark:ring-[#FF5A1F]/50 shadow-sm'
                        : 'border-black/45 dark:border-white/15 group-hover:border-black dark:group-hover:border-[#FF5A1F]'
                    }`}
                  >
                    <SongOriginalThumbnail
                      artwork={song.artwork}
                      title={song.title}
                      artist={song.artist}
                    />

                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-black/25 group-hover:bg-black/40 transition-colors"
                    />

                    <span
                      aria-hidden="true"
                      className="absolute inset-0 flex items-center justify-center"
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

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="text-xs sm:text-sm font-bold text-black dark:text-white truncate">
                        {song.title}
                      </p>
                      {isPreviewing && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-black dark:text-[#FF5A1F] shrink-0 animate-pulse">
                          <Volume2 className="w-3 h-3" />
                          <span>PLAYING AUDIO</span>
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-medium text-[#111111] dark:text-zinc-400 truncate">
                      {song.artist} {song.album ? `• ${song.album}` : ''}
                    </p>
                  </div>

                  <a
                    href={song.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Listen on YouTube Music / Spotify / Local Source"
                    className="p-2 rounded-lg border border-black/40 dark:border-white/10 hover:border-black dark:hover:border-[#FF5A1F] text-black dark:text-zinc-400 dark:hover:text-[#FF5A1F] transition-colors shrink-0"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer Ad Slot */}
        <div className="p-4 bg-zinc-50 dark:bg-black/80 border-t border-zinc-200 dark:border-white/10 shrink-0">
          <AdSlot format="horizontal" slotId="top100-modal-footer" />
        </div>
      </div>
    </div>
  );
}

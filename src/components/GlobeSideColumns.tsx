import { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, Radio, Globe, RefreshCw } from 'lucide-react';
import { fetchRadioBrowserStations, cleanCountryName, type RadioStation } from '../data/stations';
import {
  getChannelsByCountryAndGenre,
  getChannelsByCountry,
  getGenresForCountry,
  channelToRadioStation,
  deduplicateChannels,
  type Channel,
} from '../data/channels';

interface GlobeLeftGenreColumnProps {
  genres: string[];
  selectedGenre: string | null;
  onSelectGenre: (genre: string | null) => void;
  onSelectStation: (station: RadioStation, autoPlay?: boolean, stationList?: RadioStation[]) => void;
  activeStationId: string;
  onHoverStation?: (st: RadioStation) => void;
  selectedCountry?: string | null;
  onClearCountry?: () => void;
  onOpenGenreModal?: () => void;
}

export function GlobeLeftGenreColumn({
  genres,
  selectedGenre,
  onSelectGenre,
  onSelectStation,
  activeStationId,
  onHoverStation,
  selectedCountry,
  onClearCountry,
  onOpenGenreModal,
}: GlobeLeftGenreColumnProps) {
  const [stations, setStations] = useState<RadioStation[]>([]);
  const [loading, setLoading] = useState(false);

  // Available genres for the selected country
  const countryGenres = useMemo(() => {
    if (!selectedCountry) return genres;
    const countrySpecific = getGenresForCountry(selectedCountry);
    const combined = new Set([...countrySpecific, ...genres]);
    return Array.from(combined).sort((a, b) => a.localeCompare(b));
  }, [selectedCountry, genres]);

  // Total channels available in selected country
  const countryChannelsCount = useMemo(() => {
    if (!selectedCountry) return 0;
    return getChannelsByCountry(selectedCountry).length;
  }, [selectedCountry]);

  useEffect(() => {
    if (!selectedGenre) {
      setStations([]);
      return;
    }

    let mounted = true;
    setLoading(true);

    const isAllChannels = selectedGenre === 'All Channels' || selectedGenre === 'All' || selectedGenre === 'All Genres';
    const queryGenre = isAllChannels ? undefined : selectedGenre;

    // 1. Instantly load matching channels from centralized dataset
    const localChannels: Channel[] = isAllChannels
      ? (selectedCountry ? getChannelsByCountry(selectedCountry) : [])
      : getChannelsByCountryAndGenre(selectedCountry, queryGenre);

    const initialStations: RadioStation[] = localChannels.map((ch, idx) => channelToRadioStation(ch, idx));
    setStations(initialStations);
    if (initialStations.length > 0 && !initialStations.some((s) => s.id === activeStationId)) {
      onSelectStation(initialStations[0], true, initialStations);
    }

    // 2. Fetch live stations from Radio-Browser API and merge smoothly without duplicates
    fetchRadioBrowserStations({
      tag: queryGenre,
      country: selectedCountry || undefined,
      limit: 30,
    })
      .then((apiStations) => {
        if (!mounted) return;

        // Convert API stations to channel format for unified deduplication
        const apiChannels: Channel[] = apiStations.map((st) => ({
          id: st.id,
          name: st.name,
          country: st.country,
          city: st.city,
          frequency: st.frequency,
          genre: st.genre,
          streamUrl: st.url_resolved,
          bitrate: st.bitrate,
          language: st.host,
          isLive: true,
          favicon: st.favicon,
          lat: st.lat,
          lng: st.lng,
          description: st.description,
        }));

        const mergedChannels = deduplicateChannels([...localChannels, ...apiChannels]);
        const finalStations = mergedChannels.map((ch, idx) => channelToRadioStation(ch, idx));

        setStations(finalStations);
        setLoading(false);
        if (finalStations.length > 0 && initialStations.length === 0) {
          onSelectStation(finalStations[0], true, finalStations);
        }
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [selectedGenre, selectedCountry]);

  return (
    <div className="flex flex-col h-[460px] w-full max-w-[260px] mx-auto bg-transparent overflow-hidden">
      {/* Header */}
      <div className="flex flex-col items-center justify-center px-4 py-3 bg-transparent border-b border-black/30 dark:border-white/5 space-y-1">
        {selectedGenre ? (
          <button
            type="button"
            onClick={() => onSelectGenre(null)}
            className="inline-flex items-center gap-1.5 text-xs text-black dark:text-[#FF5A1F] font-bold hover:opacity-75 dark:hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Genres</span>
          </button>
        ) : selectedCountry ? (
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-bold text-black dark:text-slate-200 tracking-wider uppercase truncate">
              {selectedCountry}
            </span>
            {onClearCountry && (
              <button
                type="button"
                onClick={onClearCountry}
                title="Clear selected country"
                className="text-[10px] font-bold text-black hover:opacity-75 dark:text-zinc-400 dark:hover:text-white cursor-pointer underline shrink-0"
              >
                Worldwide
              </button>
            )}
          </div>
        ) : (
          <span className="text-xs font-bold text-black dark:text-slate-200 tracking-wider uppercase text-center w-full">
            Genres (A-Z)
          </span>
        )}

        <span className="font-mono text-[10px] font-semibold text-[#111111] dark:text-slate-400 text-center w-full truncate">
          {selectedGenre
            ? selectedCountry
              ? `${selectedGenre} in ${selectedCountry}`
              : selectedGenre
            : selectedCountry
            ? `${countryGenres.length} Genres · ${countryChannelsCount} Channels`
            : `${genres.length} Genres`}
        </span>
      </div>

      {/* Fading Vertical List Body */}
      <div
        className="flex-1 overflow-y-auto py-2 space-y-0.5 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        style={{
          maskImage: 'linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)',
        }}
      >
        {!selectedGenre ? (
          <>
            {/* When country is selected, offer "All Channels in [Country]" at the top */}
            {selectedCountry && countryChannelsCount > 0 && (
              <button
                type="button"
                onClick={() => onSelectGenre('All Channels')}
                className="w-full text-center px-3 py-2 text-xs font-bold text-black dark:text-[#FF5A1F] border border-black/40 dark:border-0 bg-black/10 hover:bg-black/20 dark:bg-[#FF5A1F]/10 dark:hover:bg-[#FF5A1F]/20 rounded-xl transition-all cursor-pointer mb-2 flex items-center justify-center gap-1.5"
              >
                <Radio className="h-3 w-3 shrink-0" />
                <span className="truncate">All {selectedCountry} Channels ({countryChannelsCount})</span>
              </button>
            )}

            {countryGenres.map((genre) => (
              <button
                key={genre}
                type="button"
                onClick={() => onSelectGenre(genre)}
                className="w-full text-center px-4 py-2.5 text-xs font-bold text-black dark:text-slate-300 bg-transparent hover:bg-black/10 dark:hover:bg-white/10 dark:hover:text-white rounded-lg transition-colors cursor-pointer flex items-center justify-center"
              >
                <span className="truncate text-center w-full">{genre}</span>
              </button>
            ))}
          </>
        ) : loading && stations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-xs font-semibold text-black dark:text-slate-400 animate-pulse text-center p-4 space-y-2">
            <RefreshCw className="h-5 w-5 animate-spin text-black dark:text-[#FF5A1F]" />
            <span>Tuning into {selectedGenre}{selectedCountry ? ` in ${selectedCountry}` : ''}...</span>
          </div>
        ) : stations.length === 0 ? (
          /* Clean Empty State with quick actions */
          <div className="flex flex-col items-center justify-center h-full text-center px-4 py-6 space-y-3">
            <div className="p-2.5 rounded-full bg-[#f5efe6]/85 dark:bg-white/5 border border-black/35 dark:border-white/10 text-black dark:text-slate-400">
              <Radio className="h-5 w-5 text-black dark:text-slate-400" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-black dark:text-slate-200">
                No {selectedGenre} channels
              </p>
              <p className="text-[11px] text-[#111111] dark:text-slate-400 leading-tight">
                {selectedCountry ? `No stations matching ${selectedGenre} in ${selectedCountry}.` : 'No stations found for this genre.'}
              </p>
            </div>

            <div className="flex flex-col w-full gap-1.5 pt-1">
              {selectedCountry && countryChannelsCount > 0 && (
                <button
                  type="button"
                  onClick={() => onSelectGenre('All Channels')}
                  className="w-full rounded-xl border border-black dark:border-0 bg-[#f5efe6] hover:bg-white dark:bg-[#FF5A1F] dark:hover:bg-[#FF703D] text-black text-xs font-bold px-3 py-2 transition-all cursor-pointer shadow-md"
                >
                  View All {selectedCountry} Channels ({countryChannelsCount})
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  if (onOpenGenreModal) {
                    onOpenGenreModal();
                  } else {
                    onSelectGenre(null);
                  }
                }}
                className="w-full rounded-xl border border-black/45 dark:border-white/20 dark:hover:border-white/40 bg-[#f5efe6]/85 hover:bg-[#ebe1d3] dark:bg-white/5 dark:hover:bg-white/10 text-black dark:text-slate-200 text-xs font-bold px-3 py-1.5 transition-all cursor-pointer"
              >
                Pick Another Genre
              </button>
            </div>
          </div>
        ) : (
          stations.map((st) => {
            const isCurrent = st.id === activeStationId;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => onSelectStation(st, true, stations)}
                onMouseEnter={() => onHoverStation?.(st)}
                className={`w-full text-center px-4 py-3 transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                  isCurrent
                    ? 'bg-[#f5efe6]/85 dark:bg-transparent backdrop-blur-2xl border-x-0 border-t border-b border-black/50 dark:border-white/45 shadow-md dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.4),inset_0_-1px_0_rgba(255,255,255,0.4),0_12px_40px_rgba(0,0,0,0.9)] text-black dark:text-white'
                    : 'bg-transparent hover:bg-black/10 dark:hover:bg-white/10'
                }`}
              >
                <div className="w-full text-center">
                  <p className="text-xs font-bold text-black dark:text-slate-100 truncate text-center">{st.name}</p>
                  <p className="text-[10px] font-medium text-[#111111] dark:text-slate-400 truncate text-center">
                    {st.city}, {cleanCountryName(st.country)} · <span className="font-mono text-black dark:text-[#FF5A1F] font-bold">{st.frequency}</span>
                  </p>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

interface GlobeRightCountryColumnProps {
  countries: string[];
  selectedCountry: string | null;
  onSelectCountry: (country: string | null) => void;
  onSelectStation: (station: RadioStation, autoPlay?: boolean, stationList?: RadioStation[]) => void;
  activeStationId: string;
  onHoverCountry?: (country: string) => void;
  onHoverStation?: (st: RadioStation) => void;
}

export function GlobeRightCountryColumn({
  countries,
  selectedCountry,
  onSelectCountry,
  onSelectStation,
  activeStationId,
  onHoverCountry,
  onHoverStation,
}: GlobeRightCountryColumnProps) {
  const [stations, setStations] = useState<RadioStation[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selectedCountry) {
      setStations([]);
      return;
    }

    let mounted = true;
    setLoading(true);

    // 1. Immediately load local channels for this country
    const localChannels = getChannelsByCountry(selectedCountry);
    const initialStations = localChannels.map((ch, idx) => channelToRadioStation(ch, idx));
    setStations(initialStations);
    if (initialStations.length > 0 && (!activeStationId || !initialStations.some(s => s.id === activeStationId))) {
      onSelectStation(initialStations[0], true, initialStations);
    }

    // 2. Fetch live stations from Radio-Browser API and merge smoothly
    fetchRadioBrowserStations({ country: selectedCountry, limit: 15 }).then((data) => {
      if (!mounted) return;

      const apiChannels: Channel[] = data.map((st) => ({
        id: st.id,
        name: st.name,
        country: st.country,
        city: st.city,
        frequency: st.frequency,
        genre: st.genre,
        streamUrl: st.url_resolved,
        bitrate: st.bitrate,
        language: st.host,
        isLive: true,
        favicon: st.favicon,
        lat: st.lat,
        lng: st.lng,
        description: st.description,
      }));

      const merged = deduplicateChannels([...localChannels, ...apiChannels]);
      const final = merged.map((ch, idx) => channelToRadioStation(ch, idx));

      setStations(final);
      setLoading(false);
      if (final.length > 0 && initialStations.length === 0 && (!activeStationId || !final.some(s => s.id === activeStationId))) {
        onSelectStation(final[0], true, final);
      }
    }).catch(() => {
      if (mounted) setLoading(false);
    });

    return () => {
      mounted = false;
    };
  }, [selectedCountry]);

  return (
    <div className="flex flex-col h-[460px] w-full max-w-[260px] mx-auto bg-transparent overflow-hidden">
      {/* Header */}
      <div className="flex flex-col items-center justify-center px-4 py-3 bg-transparent border-b border-black/30 dark:border-white/5 space-y-1">
        {selectedCountry ? (
          <button
            type="button"
            onClick={() => onSelectCountry(null)}
            className="inline-flex items-center gap-1.5 text-xs text-black dark:text-[#FF5A1F] font-bold hover:opacity-75 dark:hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Countries</span>
          </button>
        ) : (
          <span className="text-xs font-bold text-black dark:text-slate-200 tracking-wider uppercase text-center w-full">
            Countries (A-Z)
          </span>
        )}
        <span className="font-mono text-[10px] font-semibold text-[#111111] dark:text-slate-400 text-center w-full">
          {selectedCountry ? selectedCountry : `${countries.length} Countries`}
        </span>
      </div>

      {/* Fading Vertical List Body */}
      <div
        className="flex-1 overflow-y-auto py-2 space-y-0.5 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        style={{
          maskImage: 'linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)',
        }}
      >
        {!selectedCountry ? (
          countries.map((country) => (
            <button
              key={country}
              type="button"
              onClick={() => onSelectCountry(country)}
              onMouseEnter={() => onHoverCountry?.(country)}
              className="w-full text-center px-4 py-2.5 text-xs font-bold text-black dark:text-slate-300 bg-transparent hover:bg-black/10 dark:hover:bg-white/10 dark:hover:text-white rounded-lg transition-colors cursor-pointer flex items-center justify-center"
            >
              <span className="truncate text-center w-full">{country}</span>
            </button>
          ))
        ) : loading && stations.length === 0 ? (
          <div className="flex items-center justify-center h-full text-xs font-semibold text-black dark:text-slate-400 animate-pulse text-center">
            Loading top stations for {selectedCountry}...
          </div>
        ) : stations.length === 0 ? (
          <div className="flex items-center justify-center h-full text-xs font-medium text-[#111111] dark:text-slate-500 italic text-center p-4">
            No top stations found for {selectedCountry}
          </div>
        ) : (
          stations.map((st) => {
            const isCurrent = st.id === activeStationId;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => onSelectStation(st, true, stations)}
                onMouseEnter={() => onHoverStation?.(st)}
                className={`w-full text-center px-4 py-3 transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                  isCurrent
                    ? 'bg-[#f5efe6]/85 dark:bg-transparent backdrop-blur-2xl border-x-0 border-t border-b border-black/50 dark:border-white/45 shadow-md dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.4),inset_0_-1px_0_rgba(255,255,255,0.4),0_12px_40px_rgba(0,0,0,0.9)] text-black dark:text-white'
                    : 'bg-transparent hover:bg-black/10 dark:hover:bg-white/10'
                }`}
              >
                <div className="w-full text-center">
                  <p className="text-xs font-bold text-black dark:text-slate-100 truncate text-center">{st.name}</p>
                  <p className="text-[10px] font-medium text-[#111111] dark:text-slate-400 truncate text-center">
                    {st.city} · <span className="font-mono text-black dark:text-[#FF5A1F] font-bold">{st.frequency}</span>
                  </p>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

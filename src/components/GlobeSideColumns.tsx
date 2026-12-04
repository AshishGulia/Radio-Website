import { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { fetchRadioBrowserStations, type RadioStation } from '../data/stations';

interface GlobeLeftGenreColumnProps {
  genres: string[];
  selectedGenre: string | null;
  onSelectGenre: (genre: string | null) => void;
  onSelectStation: (station: RadioStation) => void;
  activeStationId: string;
  onHoverStation?: (st: RadioStation) => void;
  selectedCountry?: string | null;
}

export function GlobeLeftGenreColumn({
  genres,
  selectedGenre,
  onSelectGenre,
  onSelectStation,
  activeStationId,
  onHoverStation,
  selectedCountry,
}: GlobeLeftGenreColumnProps) {
  const [stations, setStations] = useState<RadioStation[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selectedGenre) {
      setStations([]);
      return;
    }
    let mounted = true;
    setLoading(true);
    fetchRadioBrowserStations({
      tag: selectedGenre,
      country: selectedCountry || undefined,
      limit: 25,
    }).then((data) => {
      if (mounted) {
        setStations(data);
        setLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, [selectedGenre, selectedCountry]);

  return (
    <div className="flex flex-col h-[460px] w-full max-w-[260px] mx-auto bg-transparent overflow-hidden">
      {/* Header */}
      <div className="flex flex-col items-center justify-center px-4 py-3 bg-transparent border-b border-white/5 space-y-1">
        {selectedGenre ? (
          <button
            type="button"
            onClick={() => onSelectGenre(null)}
            className="inline-flex items-center gap-1.5 text-xs text-[#FF5A1F] font-semibold hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Genres</span>
          </button>
        ) : (
          <span className="text-xs font-bold text-slate-200 tracking-wider uppercase text-center w-full">
            Genres (A-Z)
          </span>
        )}
        <span className="font-mono text-[10px] text-slate-400 text-center w-full">
          {selectedGenre ? (selectedCountry ? `${selectedGenre} in ${selectedCountry}` : selectedGenre) : `${genres.length} Genres`}
        </span>
      </div>

      {/* Fading Vertical List Body */}
      <div
        className="flex-1 overflow-y-auto py-2 space-y-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        style={{
          maskImage: 'linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)',
        }}
      >
        {!selectedGenre ? (
          genres.map((genre) => (
            <button
              key={genre}
              type="button"
              onClick={() => onSelectGenre(genre)}
              className="w-full text-center px-4 py-2.5 text-xs font-medium text-slate-300 bg-transparent hover:bg-white/10 hover:text-white transition-colors cursor-pointer flex items-center justify-center"
            >
              <span className="truncate text-center w-full">{genre}</span>
            </button>
          ))
        ) : loading ? (
          <div className="flex items-center justify-center h-full text-xs text-slate-400 animate-pulse text-center">
            Loading channels for {selectedGenre}...
          </div>
        ) : stations.length === 0 ? (
          <div className="flex items-center justify-center h-full text-xs text-slate-500 italic text-center">
            No stations found for {selectedGenre} {selectedCountry ? `in ${selectedCountry}` : ''}
          </div>
        ) : (
          stations.map((st) => {
            const isCurrent = st.id === activeStationId;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => onSelectStation(st)}
                onMouseEnter={() => onHoverStation?.(st)}
                className={`w-full text-center px-4 py-3 transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                  isCurrent
                    ? 'bg-transparent backdrop-blur-2xl border-x-0 border-t border-b border-white/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.4),inset_0_-1px_0_rgba(255,255,255,0.4),0_12px_40px_rgba(0,0,0,0.9)] text-white'
                    : 'bg-transparent hover:bg-white/10'
                }`}
              >
                <div className="w-full text-center">
                  <p className="text-xs font-semibold text-slate-100 truncate text-center">{st.name}</p>
                  <p className="text-[10px] text-slate-400 truncate text-center">{st.city}, {st.country} · <span className="font-mono text-[#FF5A1F]">{st.frequency}</span></p>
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
  onSelectStation: (station: RadioStation) => void;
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
    fetchRadioBrowserStations({ country: selectedCountry, limit: 10 }).then((data) => {
      if (mounted) {
        setStations(data);
        setLoading(false);
        if (data.length > 0) {
          onSelectStation(data[0]);
        }
      }
    });
    return () => {
      mounted = false;
    };
  }, [selectedCountry]);

  return (
    <div className="flex flex-col h-[460px] w-full max-w-[260px] mx-auto bg-transparent overflow-hidden">
      {/* Header */}
      <div className="flex flex-col items-center justify-center px-4 py-3 bg-transparent border-b border-white/5 space-y-1">
        {selectedCountry ? (
          <button
            type="button"
            onClick={() => onSelectCountry(null)}
            className="inline-flex items-center gap-1.5 text-xs text-[#FF5A1F] font-semibold hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Countries</span>
          </button>
        ) : (
          <span className="text-xs font-bold text-slate-200 tracking-wider uppercase text-center w-full">
            Countries (A-Z)
          </span>
        )}
        <span className="font-mono text-[10px] text-slate-400 text-center w-full">
          {selectedCountry ? selectedCountry : `${countries.length} Countries`}
        </span>
      </div>

      {/* Fading Vertical List Body */}
      <div
        className="flex-1 overflow-y-auto py-2 space-y-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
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
              className="w-full text-center px-4 py-2.5 text-xs font-medium text-slate-300 bg-transparent hover:bg-white/10 hover:text-white transition-colors cursor-pointer flex items-center justify-center"
            >
              <span className="truncate text-center w-full">{country}</span>
            </button>
          ))
        ) : loading ? (
          <div className="flex items-center justify-center h-full text-xs text-slate-400 animate-pulse text-center">
            Loading top stations for {selectedCountry}...
          </div>
        ) : stations.length === 0 ? (
          <div className="flex items-center justify-center h-full text-xs text-slate-500 italic text-center">
            No top stations found for {selectedCountry}
          </div>
        ) : (
          stations.map((st) => {
            const isCurrent = st.id === activeStationId;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => onSelectStation(st)}
                onMouseEnter={() => onHoverStation?.(st)}
                className={`w-full text-center px-4 py-3 transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                  isCurrent
                    ? 'bg-transparent backdrop-blur-2xl border-x-0 border-t border-b border-white/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.4),inset_0_-1px_0_rgba(255,255,255,0.4),0_12px_40px_rgba(0,0,0,0.9)] text-white'
                    : 'bg-transparent hover:bg-white/10'
                }`}
              >
                <div className="w-full text-center">
                  <p className="text-xs font-semibold text-slate-100 truncate text-center">{st.name}</p>
                  <p className="text-[10px] text-slate-400 truncate text-center">{st.city} · <span className="font-mono text-[#FF5A1F]">{st.frequency}</span></p>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

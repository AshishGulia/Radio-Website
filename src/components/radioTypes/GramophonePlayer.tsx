import { useState } from 'react';
import { Play, Pause, SkipBack, SkipForward } from 'lucide-react';
import { getStationLocalTime, type RadioStation } from '../../data/stations';

interface GramophonePlayerProps {
  activeStation: RadioStation;
  isPlaying: boolean;
  volume: number;
  onTogglePlay: () => void;
  onPrevStation: () => void;
  onNextStation: () => void;
  onVolumeChange: (vol: number) => void;
}

export function GramophonePlayer({
  activeStation,
  isPlaying,
  volume,
  onTogglePlay,
  onPrevStation,
  onNextStation,
  onVolumeChange,
}: GramophonePlayerProps) {
  const [isMuted, setIsMuted] = useState(false);
  const effectiveVol = isMuted ? 0 : volume;
  const volumePercent = Math.round(effectiveVol * 100);
  const knobAngle = -135 + effectiveVol * 270;

  const handleKnobClick = () => {
    if (isMuted) {
      setIsMuted(false);
      if (volume === 0) onVolumeChange(0.5);
    } else {
      const next = effectiveVol >= 1 ? 0 : Math.min(1, effectiveVol + 0.25);
      onVolumeChange(next);
      if (next === 0) setIsMuted(true);
    }
  };

  return (
    <div className="relative w-full max-w-xl mx-auto flex flex-col items-center justify-center py-2 select-none">
      {/* Fixed 3:4 aspect-ratio stage matching the front-facing gramophone photograph */}
      <section
        aria-label="Interactive Vintage Brass Gramophone"
        className="relative w-full max-w-[440px] sm:max-w-[480px] aspect-[3/4]"
      >
        {/* Antique Brass Horn Gramophone with white studio background removed, keeping only the main object */}
        <div
          className="w-full h-full relative isolate pointer-events-none select-none drop-shadow-[0_22px_45px_rgba(0,0,0,0.9)]"
          style={{
            clipPath:
              'polygon(38% 7%, 58% 7%, 68% 12%, 75% 21%, 76% 32%, 73% 43%, 70% 53%, 80% 57%, 81% 66%, 87% 69%, 87% 76%, 81% 78%, 81% 89.5%, 19% 89.5%, 19% 57%, 27% 54%, 34% 47%, 29% 41%, 23% 33%, 22% 22%, 28% 12%)',
          }}
        >
          {/* Warm antique-brass (top horn) & dark-walnut (bottom base) silhouette backing to absorb any residual white pixels */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, #E2BE78 0%, #C89E51 45%, #5E4026 55%, #2D1D11 100%)',
            }}
          />
          <img
            src="https://lh3.googleusercontent.com/aida/ALJJyrD8hhzMttT6PRKwSZa_o5JZCW3s4GxPRZS2VnB2xCP8WQr2aSfAzuJPVxTXwG5lTcTkGFft3TAr9HhoIr0i9b9MuFksJhgr4O7WSGbdrb0To5VuZ2phhZBP3sKshnlJIU_O6n6lmgKvgHu1ni_jCLHKL99aVf4nDCIwirKDEBKRHOxl5F2q1MfFWiW9ZbLcewh8tJXCcJdT2gZM4zRu4yPrzzwrsfnk8spJJU4aq6jE5sLxmzlk3hH_5Z1LrZbia9HD"
            alt="Front view of an antique engraved brass horn gramophone on a dark walnut wooden box base"
            referrerPolicy="no-referrer"
            className="relative w-full h-full object-contain mix-blend-multiply brightness-105 contrast-110"
          />
        </div>

        {/* Continuously Spinning Vinyl Record Disc Overlay aligned over the Platter */}
        <div
          aria-hidden="true"
          className="vinyl-perspective absolute left-[27.5%] w-[45%] top-[45.5%] aspect-square pointer-events-none flex items-center justify-center z-10"
        >
          <div
            id="vinyl-disc"
            className="vinyl-rotor w-full h-full rounded-full flex items-center justify-center relative border border-[#E8C177]/50 shadow-[0_0_18px_rgba(0,0,0,0.85)]"
          >
            {/* Visible rotating groove highlights */}
            <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full">
              <circle
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke="rgba(232,193,119,0.45)"
                strokeWidth="1.2"
                strokeDasharray="16 14"
              />
              <circle
                cx="50"
                cy="50"
                r="34"
                fill="none"
                stroke="rgba(255,246,224,0.4)"
                strokeWidth="1.2"
                strokeDasharray="12 10"
              />
              <circle
                cx="50"
                cy="50"
                r="24"
                fill="none"
                stroke="rgba(232,193,119,0.5)"
                strokeWidth="1"
                strokeDasharray="8 8"
              />
            </svg>

            {/* Rotating Gold & Cream Center Label with Spindle Marker */}
            <div className="w-[34%] h-[34%] rounded-full bg-[#C8A45D]/95 border border-[#E8C177] flex items-center justify-center relative shadow-inner">
              <div className="w-1.5 h-1.5 rounded-full bg-[#16130E]" />
              <div className="absolute top-1.5 w-1 h-3.5 rounded-full bg-[#513A00]" />
              <div className="absolute bottom-1.5 w-1 h-2.5 rounded-full bg-[#FFF6E0]/80" />
            </div>
          </div>
        </div>

        {/* Interactive Control Plate inlaid cleanly between the two fluted brass corner pillars of the box base */}
        <div className="gramophone-plate rounded-md px-1.5 sm:px-2.5 py-1 flex items-center justify-between gap-1.5 sm:gap-2 absolute left-[27.5%] right-[26.5%] top-[73.5%] bottom-[13.5%] z-20">
          {/* Left: Rotary Brushed-Brass Volume Knob */}
          <div className="hidden sm:flex flex-col items-center justify-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={handleKnobClick}
              aria-label={`Adjust volume (${volumePercent}%)`}
              title={`Volume: ${volumePercent}%`}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full brushed-brass border border-[#E8C177] flex items-center justify-center cursor-pointer transition-transform duration-100 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E8C177]"
              style={{ transform: `rotate(${knobAngle}deg)` }}
            >
              <span className="w-0.5 h-2.5 rounded-full bg-[#402D00] -translate-y-2" />
            </button>
            <span className="font-mono text-[10px] text-[#D9C4A0] tabular-nums">
              {volumePercent}%
            </span>
          </div>

          {/* Center: Recessed Matte-Black FM & Now Playing Display (5 Required Station Items) */}
          <div className="display-bezel rounded px-1.5 sm:px-2 py-0.5 flex-1 min-w-0 h-full flex flex-col items-center justify-center text-center overflow-hidden">
            <span className="font-display text-[10px] sm:text-[11px] font-bold text-[#FDF4DC] truncate max-w-full leading-tight">
              {activeStation.name}
            </span>
            <h1 className="font-display text-xs sm:text-sm font-black text-[#E8C177] tabular-nums leading-tight">
              {activeStation.frequency}
            </h1>
            <p className="font-body text-[9px] sm:text-[10px] text-[#D1C5B4] truncate max-w-full leading-tight">
              {activeStation.city}, {activeStation.country}
            </p>
            <div className="w-full flex items-center justify-between gap-1 text-[8px] sm:text-[9px] font-mono text-[#E8C177]/90 px-0.5 leading-tight mt-0.5">
              <span className="shrink-0">{getStationLocalTime(activeStation)}</span>
              <span className="truncate text-[#D9C4A0]">{activeStation.genre}</span>
            </div>
          </div>

          {/* Right: 3 Radial Brushed-Brass Media Buttons (Previous, Play/Pause, Next) */}
          <div className="grid grid-cols-3 gap-1 shrink-0">
            <button
              type="button"
              onClick={onPrevStation}
              aria-label="Previous station"
              className="w-6 h-6 sm:w-7 sm:h-7 rounded brushed-brass-key text-[#513A00] border border-[#E8C177] flex items-center justify-center transition-colors duration-100 ease-out cursor-pointer active:scale-95"
            >
              <SkipBack className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-current" />
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause broadcast' : 'Play broadcast'}
              aria-pressed={isPlaying}
              className="w-6 h-6 sm:w-7 sm:h-7 rounded brushed-brass-key text-[#513A00] border border-[#E8C177] flex items-center justify-center transition-colors duration-100 ease-out cursor-pointer active:scale-95"
            >
              {isPlaying ? (
                <Pause className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-current" />
              ) : (
                <Play className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-current" />
              )}
            </button>

            <button
              type="button"
              onClick={onNextStation}
              aria-label="Next station"
              className="w-6 h-6 sm:w-7 sm:h-7 rounded brushed-brass-key text-[#513A00] border border-[#E8C177] flex items-center justify-center transition-colors duration-100 ease-out cursor-pointer active:scale-95"
            >
              <SkipForward className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-current" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

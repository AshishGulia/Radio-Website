import { useState } from 'react';
import { Play, Pause, SkipBack, SkipForward } from 'lucide-react';
import { getStationLocalTime, type RadioStation } from '../../data/stations';

interface MilitaryFieldRadioProps {
  activeStation: RadioStation;
  isPlaying: boolean;
  volume: number;
  onTogglePlay: () => void;
  onPrevStation: () => void;
  onNextStation: () => void;
  onVolumeChange: (vol: number) => void;
}

export function MilitaryFieldRadio({
  activeStation,
  isPlaying,
  volume,
  onTogglePlay,
  onPrevStation,
  onNextStation,
  onVolumeChange,
}: MilitaryFieldRadioProps) {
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
      {/* Fixed 3:4 aspect-ratio stage matching the front-facing military olive handset radio */}
      <section
        aria-label="Interactive Vintage Military Handset Radio"
        className="relative w-full max-w-[440px] sm:max-w-[480px] aspect-[3/4]"
      >
        <img
          src="/assets/aistudio/vintage_handset_radio.png"
          alt="Front view of a vintage olive-green military field handset radio with coiled cord and brass dial"
          className="w-full h-full object-contain select-none pointer-events-none drop-shadow-[0_22px_45px_rgba(0,0,0,0.9)]"
        />

        {/* Upper Speaker Grille Overlay: Live FM Readout & Now Playing Metadata (5 Required Station Items) */}
        <div className="handset-glass rounded-xs px-2 sm:px-3 py-1 flex flex-col items-center justify-center text-center absolute left-[32%] right-[31%] top-[35.5%] bottom-[53.5%] overflow-hidden z-20">
          {/* Top Row: FM Name & Local Time */}
          <div className="w-full flex items-center justify-between gap-1">
            <span className="font-display font-bold text-[10px] sm:text-xs text-[#FDF4DC] truncate">
              {activeStation.name}
            </span>
            <span className="font-mono text-[9px] sm:text-[10px] text-[#E8C177] tabular-nums shrink-0">
              {getStationLocalTime(activeStation)}
            </span>
          </div>

          {/* Center: Live FM Frequency */}
          <h1 className="font-display text-sm sm:text-lg font-black text-[#E8C177] tabular-nums leading-tight my-0.5">
            {activeStation.frequency}
          </h1>

          {/* Bottom Row: City, Country & Genre Category */}
          <div className="w-full flex items-center justify-between gap-1 text-[9px] sm:text-[10px]">
            <span className="font-body text-[#D9C4A0] truncate">
              {activeStation.city}, {activeStation.country}
            </span>
            <span className="font-body text-[#D1C5B4] truncate max-w-[48%] text-right">
              {activeStation.genre}
            </span>
          </div>
        </div>

        {/* Center Round Brass Dial: Rotary Volume Control aligned directly over the round center button on the handset body */}
        <button
          type="button"
          onClick={handleKnobClick}
          aria-label={`Adjust volume (${volumePercent}%)`}
          title={`Volume: ${volumePercent}%`}
          className="center-brass-dial absolute left-[50%] top-[63.5%] w-[9.6%] aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center cursor-pointer transition-transform duration-100 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E8C177] z-20"
          style={{ transform: `rotate(${knobAngle}deg)` }}
        >
          <span className="w-0.5 h-2.5 sm:h-3 rounded-full bg-[#E8C177] -translate-y-1.5 sm:-translate-y-2" />
        </button>

        {/* Lower Center 3 Olive-Green Media Keys (Previous, Play/Pause, Next) positioned cleanly below the center dial */}
        <div className="absolute left-[50%] top-[70.8%] -translate-x-1/2 grid grid-cols-3 gap-1.5 sm:gap-2 z-20">
          <button
            type="button"
            onClick={onPrevStation}
            aria-label="Previous station"
            className="w-7 h-6 sm:w-8 sm:h-7 rounded-xs olive-device-key text-[#E8C177] flex items-center justify-center transition-colors duration-100 ease-out cursor-pointer active:scale-95"
          >
            <SkipBack className="h-3.5 w-3.5 fill-current" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause broadcast' : 'Play broadcast'}
            aria-pressed={isPlaying}
            className="w-7 h-6 sm:w-8 sm:h-7 rounded-xs olive-device-key text-[#E8C177] flex items-center justify-center transition-colors duration-100 ease-out cursor-pointer active:scale-95"
          >
            {isPlaying ? (
              <Pause className="h-3.5 w-3.5 fill-current" />
            ) : (
              <Play className="h-3.5 w-3.5 fill-current" />
            )}
          </button>

          <button
            type="button"
            onClick={onNextStation}
            aria-label="Next station"
            className="w-7 h-6 sm:w-8 sm:h-7 rounded-xs olive-device-key text-[#E8C177] flex items-center justify-center transition-colors duration-100 ease-out cursor-pointer active:scale-95"
          >
            <SkipForward className="h-3.5 w-3.5 fill-current" />
          </button>
        </div>
      </section>
    </div>
  );
}

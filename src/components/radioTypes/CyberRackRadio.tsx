import { useState } from 'react';
import { Play, Pause, SkipBack, SkipForward } from 'lucide-react';
import { getStationLocalTime, type RadioStation } from '../../data/stations';

interface CyberRackRadioProps {
  activeStation: RadioStation;
  isPlaying: boolean;
  volume: number;
  onTogglePlay: () => void;
  onPrevStation: () => void;
  onNextStation: () => void;
  onVolumeChange: (vol: number) => void;
}

export function CyberRackRadio({
  activeStation,
  isPlaying,
  volume,
  onTogglePlay,
  onPrevStation,
  onNextStation,
  onVolumeChange,
}: CyberRackRadioProps) {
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
      {/* Fixed 4:3 aspect-ratio stage matching the front-facing vintage boombox stereo */}
      <section
        aria-label="Interactive Vintage Boombox Stereo"
        className="relative w-full aspect-[4/3] max-w-xl"
      >
        {/* Vintage Boombox Stereo with black background removed, keeping only the main stereo object */}
        <div
          className="w-full h-full relative pointer-events-none select-none drop-shadow-[0_22px_45px_rgba(0,0,0,0.9)]"
          style={{
            clipPath:
              'polygon(16% 14%, 84% 14%, 84% 28.5%, 92.5% 28.5%, 92.5% 86.5%, 7.5% 86.5%, 7.5% 28.5%, 16% 28.5%)',
          }}
        >
          {/* Solid dark chassis backing inside the main rectangular stereo body so bright background video does not bleed through dark speakers */}
          <div className="absolute left-[8%] right-[8%] top-[29.5%] bottom-[14%] rounded-lg bg-[#0B0C0E]" />
          <img
            src="https://lh3.googleusercontent.com/aida/ALJJyrDsSgF73J4UJnQV5XFXoSKiZFg-8_RRVdn-5J6sMWTZSkHjOHvjTbL6o7U7ume0veZ-oD_TlZ9TjCyB5ezqdN4hR1q9PgcjgKgAa3U6G5-wq7jfDOycOVQ5qoCehPGxTULTo-3BGyF9tDMcm-62NyqcPWTItq4xeXS1Wb2Zxg4LNLI8ATer9F_lKY1jTqAeOXXDp3CocU41uoZmmDKddIUpVQjNz5RkiRf7z0O73Xrv8CfMkCkoiHpFMaib3luI"
            alt="Front view of a vintage silver and chrome stereo boombox with warm amber backlit frequency dial and dual speakers"
            referrerPolicy="no-referrer"
            className="relative w-full h-full object-contain mix-blend-lighten"
          />
        </div>

        {/* Upper Tuner Dial Overlay: Live FM Readout & Now Playing Metadata (5 Required Station Items) */}
        <div className="stereo-glass rounded-xs px-2 sm:px-3 py-1 flex items-center justify-between gap-1.5 sm:gap-2 absolute left-[29.8%] right-[24.5%] top-[39.4%] bottom-[51.4%] overflow-hidden z-20">
          {/* Left: FM Name & City, Country */}
          <div className="flex flex-col min-w-0 max-w-[38%] text-left">
            <span className="font-display font-bold text-[10px] sm:text-xs text-[#FDF4DC] truncate leading-tight">
              {activeStation.name}
            </span>
            <span className="font-body text-[8px] sm:text-[10px] text-[#E8C177]/90 truncate leading-tight">
              {activeStation.city}, {activeStation.country}
            </span>
          </div>

          {/* Center: Live FM Frequency */}
          <div className="shrink-0 text-center px-0.5">
            <h1 className="font-display text-xs sm:text-base font-black text-[#E8C177] tabular-nums tracking-tight leading-none">
              {activeStation.frequency}
            </h1>
          </div>

          {/* Right: Local Time & Genre Category */}
          <div className="flex flex-col min-w-0 max-w-[38%] text-right">
            <span className="font-mono text-[9px] sm:text-[11px] text-[#E8C177] font-semibold tabular-nums leading-tight">
              {getStationLocalTime(activeStation)}
            </span>
            <span className="font-body text-[8px] sm:text-[10px] text-[#D1C5B4] truncate leading-tight">
              {activeStation.genre}
            </span>
          </div>
        </div>

        {/* Lower Center Hardware Bay: Rotary Volume Knob + 3 Media Buttons */}
        <div className="stereo-inlay rounded-xs px-1.5 sm:px-2.5 py-1 flex items-center justify-between gap-1 sm:gap-2 absolute left-[41.4%] right-[35.1%] top-[75.0%] bottom-[16.2%] z-20">
          {/* Left: Rotary Brushed-Chrome Volume Knob */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleKnobClick}
              aria-label={`Adjust volume (${volumePercent}%)`}
              title={`Volume: ${volumePercent}%`}
              className="w-6.5 h-6.5 sm:w-8 sm:h-8 rounded-full brushed-chrome border border-[#9A8F80] flex items-center justify-center cursor-pointer transition-transform duration-100 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E8C177]"
              style={{ transform: `rotate(${knobAngle}deg)` }}
            >
              <span className="w-0.5 h-2 rounded-full bg-[#16130E] -translate-y-1.5" />
            </button>
          </div>

          {/* Right: 3 Brushed-Chrome Hardware Media Keys (Previous, Play/Pause, Next) */}
          <div className="grid grid-cols-3 gap-1 shrink-0">
            <button
              type="button"
              onClick={onPrevStation}
              aria-label="Previous station"
              className="w-5.5 h-5.5 sm:w-7 sm:h-7 rounded-xs brushed-chrome-key text-[#16130E] border border-[#9A8F80] flex items-center justify-center transition-colors duration-100 ease-out cursor-pointer active:scale-95"
            >
              <SkipBack className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-current" />
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause broadcast' : 'Play broadcast'}
              aria-pressed={isPlaying}
              className="w-5.5 h-5.5 sm:w-7 sm:h-7 rounded-xs brushed-chrome-key text-[#16130E] border border-[#9A8F80] flex items-center justify-center transition-colors duration-100 ease-out cursor-pointer active:scale-95"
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
              className="w-5.5 h-5.5 sm:w-7 sm:h-7 rounded-xs brushed-chrome-key text-[#16130E] border border-[#9A8F80] flex items-center justify-center transition-colors duration-100 ease-out cursor-pointer active:scale-95"
            >
              <SkipForward className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-current" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

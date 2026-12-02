import { useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { getStationLocalTime, type RadioStation } from '../data/stations';

interface VintageRadioPlayerProps {
  activeStation: RadioStation;
  isPlaying: boolean;
  volume: number;
  onTogglePlay: () => void;
  onPrevStation: () => void;
  onNextStation: () => void;
  onVolumeChange: (vol: number) => void;
}

export function VintageRadioPlayer({
  activeStation,
  isPlaying,
  volume,
  onTogglePlay,
  onPrevStation,
  onNextStation,
  onVolumeChange,
}: VintageRadioPlayerProps) {
  const [isMuted, setIsMuted] = useState(false);
  const effectiveVol = isMuted ? 0 : volume;
  const volumePercent = Math.round(effectiveVol * 100);
  const knobAngle = -135 + effectiveVol * 270;

  // Handle clicking / turning the volume knob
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
    <div className="relative w-full max-w-[360px] sm:max-w-[490px] md:max-w-[540px] mx-auto flex flex-col items-center justify-center py-1 sm:py-2 select-none">
      {/* Subtle core convergence halo */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden"
      >
        <div className="w-56 h-56 sm:w-72 sm:h-72 rounded-full bg-gradient-to-r from-[#E8C177]/10 via-[#FF5A1F]/8 to-transparent blur-2xl" />
      </div>

      <section
        aria-label="Interactive Vintage Radio Nerve Player"
        className="relative pt-9 sm:pt-14 pb-2 w-full z-10"
      >
        {/* Sleek Telescopic Antenna mounted on Top-Left with Radiating Signal Waves */}
        <div
          aria-hidden="true"
          className="absolute left-8 sm:left-14 -top-2 sm:-top-4 w-1 h-28 sm:h-40 origin-bottom rotate-[32deg] rounded-full telescopic-antenna z-0"
        >
          {/* Antenna Tip with Radiating Signal Pulses */}
          <div className="absolute -top-1.5 -left-1 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full brushed-brass shadow-[0_0_14px_#E8C177]">
            <span
              className="absolute -inset-2.5 sm:-inset-3 rounded-full border border-[#E8C177] animate-ping opacity-75 pointer-events-none"
              style={{ animationDuration: '1.8s' }}
            />
            <span
              className="absolute -inset-5 sm:-inset-6 rounded-full border border-[#FF5A1F] animate-ping opacity-50 pointer-events-none"
              style={{ animationDuration: '2.5s', animationDelay: '0.6s' }}
            />
          </div>
        </div>

        {/* Top Knurled 3D Brass Knobs on Chassis Edge */}
        <div className="flex items-end justify-between px-8 sm:px-12 relative z-10">
          <div className="w-7 h-2.5 sm:w-9 sm:h-3.5 rounded-t-sm brushed-brass border-x border-t border-[#E8C177]" />
          <div className="w-7 h-2.5 sm:w-9 sm:h-3.5 rounded-t-sm brushed-brass border-x border-t border-[#E8C177]" />
        </div>

        {/* Radio Chassis Outer Frame */}
        <div className="relative z-10">
          {/* Left & Right Side 3D Strap Lugs */}
          <div
            aria-hidden="true"
            className="absolute -left-1.5 sm:-left-2 top-6 sm:top-8 w-1.5 sm:w-2 h-3.5 sm:h-4 rounded-l-sm brushed-brass"
          />
          <div
            aria-hidden="true"
            className="absolute -right-1.5 sm:-right-2 top-6 sm:top-8 w-1.5 sm:w-2 h-3.5 sm:h-4 rounded-r-sm brushed-brass"
          />

          <div className="rounded-xl chassis-leather border border-[#E8C177]/70 p-2 sm:p-3.5 shadow-2xl">
            {/* Inner Golden Trim Border */}
            <div className="rounded-lg border border-[#E8C177]/50 p-2 sm:p-3.5 grid grid-cols-12 gap-2 sm:gap-3.5 bg-black/40">
              {/* LEFT COLUMN: Compact Speaker Mesh + Volume Knob */}
              <div className="col-span-5 flex flex-col gap-2 sm:gap-2.5">
                {/* Speaker Mesh Grille with live audio reactive pulse */}
                <div
                  aria-label="Radio speaker grille"
                  className="speaker-mesh rounded-md min-h-[104px] sm:min-h-[164px] w-full flex items-center justify-center relative overflow-hidden border border-[#E8C177]/30"
                >
                  <div
                    className={`w-10 h-10 sm:w-14 sm:h-14 rounded-full border border-[#E8C177]/40 transition-transform duration-300 ${
                      isPlaying
                        ? 'scale-110 bg-[#E8C177]/15 shadow-[0_0_22px_rgba(232,193,119,0.4)] animate-pulse'
                        : 'scale-95 opacity-40'
                    }`}
                  />
                </div>

                {/* Bottom-Left Volume Knob Compartment */}
                <div className="rounded-md bg-dark-surface border border-[#E8C177]/40 py-1.5 px-1.5 sm:py-2 sm:px-2 flex flex-col items-center justify-center gap-1">
                  <div className="flex items-center justify-between w-full px-0.5 text-[8px] sm:text-[9px] font-mono text-[#E8C177]/75">
                    <span>MIN</span>
                    <span className="text-[#E8C177] font-bold">VOL</span>
                    <span>MAX</span>
                  </div>

                  {/* Volume Knob with Golden Indicator Notch */}
                  <div className="relative flex items-center justify-center my-0.5">
                    <div
                      className="absolute -inset-1.5 rounded-full border border-dashed border-[#E8C177]/30 pointer-events-none animate-spin"
                      style={{ animationDuration: '60s' }}
                    />

                    <button
                      type="button"
                      onClick={handleKnobClick}
                      aria-label={`Adjust volume (${volumePercent}%)`}
                      title={`Volume: ${volumePercent}% (Click to cycle volume)`}
                      className="w-9 h-9 sm:w-12 sm:h-12 rounded-full brushed-brass border-2 border-[#E8C177] flex items-center justify-center cursor-pointer transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E8C177] shadow-[0_4px_10px_rgba(0,0,0,0.8)] relative"
                    >
                      <div
                        className="absolute inset-0 flex items-start justify-center pt-0.5 sm:pt-1 transition-transform duration-200 pointer-events-none"
                        style={{ transform: `rotate(${knobAngle}deg)` }}
                      >
                        <span className="w-1 sm:w-1.5 h-2.5 sm:h-3.5 rounded-full bg-[#111] border border-[#E8C177] shadow-[0_0_6px_#E8C177]" />
                      </div>
                      <div className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5 rounded-full bg-black/80 border border-[#E8C177]/60 flex items-center justify-center z-10">
                        <span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-[#E8C177]" />
                      </div>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 w-full justify-center">
                    <button
                      type="button"
                      onClick={() => setIsMuted((m) => !m)}
                      className="text-[#E8C177] hover:text-white transition-colors cursor-pointer"
                      title={isMuted ? 'Unmute' : 'Mute'}
                    >
                      {isMuted || volume === 0 ? (
                        <VolumeX className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-red-400" />
                      ) : (
                        <Volume2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                      )}
                    </button>
                    <span className="font-mono text-[10px] sm:text-[11px] text-[#E8C177] font-bold tabular-nums">
                      {isMuted ? 'MUTED' : `${volumePercent}%`}
                    </span>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: Compact Station Display + Lower 3 Media Keys */}
              <div className="col-span-7 flex flex-col justify-between gap-2 sm:gap-2.5">
                {/* Recessed Matte-Black Station Display */}
                <div className="display-bezel rounded-md px-2.5 py-2 sm:px-3.5 sm:py-3 flex flex-col items-center justify-center text-center min-h-[112px] sm:min-h-[146px] gap-0.5 sm:gap-1 relative overflow-hidden border border-[#E8C177]/40 bg-black/80">
                  <h2 className="font-title text-xs sm:text-base font-bold text-[#E8C177] truncate max-w-full">
                    {activeStation.name}
                  </h2>

                  <h1 className="font-display text-xl sm:text-3xl font-extrabold text-[#E8C177] tabular-nums tracking-tight drop-shadow-[0_2px_8px_rgba(232,193,119,0.35)]">
                    {activeStation.frequency}
                  </h1>

                  <p className="font-body text-[10px] sm:text-xs text-[#E8C177]/90 truncate max-w-full font-medium">
                    {activeStation.city}, {activeStation.country}
                  </p>

                  <div className="w-full h-px bg-[#E8C177]/25 my-0.5 sm:my-1" />

                  <div className="w-full flex items-center justify-between text-[9px] sm:text-[11px] font-mono text-[#E8C177]/85 px-0.5 gap-1">
                    <span className="shrink-0">{getStationLocalTime(activeStation)}</span>
                    <span className="truncate max-w-[90px] sm:max-w-[125px] text-right font-medium">
                      {activeStation.genre}
                    </span>
                  </div>
                </div>

                {/* Horizontal Golden Trim Divider */}
                <div className="h-px w-full bg-[#E8C177]/50" />

                {/* Lower-Right 3 Radial Brushed-Gold Media Buttons */}
                <div className="py-0.5 sm:py-1 flex items-center justify-center">
                  <div className="grid grid-cols-3 gap-2 sm:gap-3 w-full max-w-[172px] sm:max-w-[210px]">
                    <button
                      type="button"
                      onClick={onPrevStation}
                      aria-label="Previous station"
                      className="w-full h-9 sm:h-12 rounded brushed-brass-key text-dark-on-primary-container border border-[#E8C177] flex items-center justify-center transition-all duration-150 cursor-pointer hover:scale-105 active:scale-95 shadow-md"
                    >
                      <SkipBack className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-current text-black" />
                    </button>

                    <button
                      type="button"
                      onClick={onTogglePlay}
                      aria-label={isPlaying ? 'Pause broadcast' : 'Play broadcast'}
                      aria-pressed={isPlaying}
                      className="w-full h-9 sm:h-12 rounded brushed-brass-key text-dark-on-primary-container border border-[#E8C177] flex items-center justify-center transition-all duration-150 cursor-pointer hover:scale-105 active:scale-95 shadow-md"
                    >
                      {isPlaying ? (
                        <Pause className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-current text-black" />
                      ) : (
                        <Play className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-current text-black" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={onNextStation}
                      aria-label="Next station"
                      className="w-full h-9 sm:h-12 rounded brushed-brass-key text-dark-on-primary-container border border-[#E8C177] flex items-center justify-center transition-all duration-150 cursor-pointer hover:scale-105 active:scale-95 shadow-md"
                    >
                      <SkipForward className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-current text-black" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3D Hardware Rubber Feet */}
          <div className="flex items-start justify-between px-8 sm:px-10">
            <div className="w-8 h-2 sm:w-10 sm:h-2.5 rounded-b-md bg-dark-surface border-x border-b border-[#E8C177]/40 shadow-md" />
            <div className="w-8 h-2 sm:w-10 sm:h-2.5 rounded-b-md bg-dark-surface border-x border-b border-[#E8C177]/40 shadow-md" />
          </div>
        </div>
      </section>
    </div>
  );
}

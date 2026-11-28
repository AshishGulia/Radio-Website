import { useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { getStationLocalTime, type RadioStation } from '../../data/stations';

interface BraunTubeRadioProps {
  activeStation: RadioStation;
  isPlaying: boolean;
  volume: number;
  onTogglePlay: () => void;
  onPrevStation: () => void;
  onNextStation: () => void;
  onVolumeChange: (vol: number) => void;
}

export function BraunTubeRadio({
  activeStation,
  isPlaying,
  volume,
  onTogglePlay,
  onPrevStation,
  onNextStation,
  onVolumeChange,
}: BraunTubeRadioProps) {
  const [isMuted, setIsMuted] = useState(false);
  const effectiveVol = isMuted ? 0 : volume;
  const volumePercent = Math.round(effectiveVol * 100);

  // Calculate needle position along the horizontal analog scale (88 MHz to 108 MHz)
  const freqNum = activeStation.freqNumeric || 98.4;
  const needlePercent = Math.max(5, Math.min(95, ((freqNum - 87.5) / (108.5 - 87.5)) * 100));

  return (
    <div className="relative w-full max-w-xl mx-auto flex flex-col items-center justify-center py-2 select-none">
      {/* 1958 Braun Atelier Bauhaus Minimalist Chassis */}
      <div className="relative w-full rounded-2xl bg-gradient-to-b from-[#24272C] via-[#1A1C20] to-[#141518] p-5 shadow-[0_25px_60px_rgba(0,0,0,0.85)] border border-[#3A3E47] text-slate-100">
        
        {/* Top Faceplate Strip: FM Name and Frequency */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10 px-1">
          <h3 className="font-display font-black text-sm text-slate-100 truncate max-w-[280px]">
            {activeStation.name}
          </h3>
          <span className="font-mono text-sm text-amber-300 font-black">
            {activeStation.frequency}
          </span>
        </div>

        {/* Middle Section: Backlit Amber Analog Scale with Pointer Needle */}
        <div className="my-4 rounded-xl bg-gradient-to-b from-[#08090C] to-[#0F1116] border border-amber-900/30 p-3.5 relative overflow-hidden shadow-inner">
          {/* Warm Backlit Glow */}
          <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 via-amber-400/15 to-amber-500/10 pointer-events-none" />

          {/* Analog Dial Ruler Track with Ruler Ticks */}
          <div className="relative z-10 h-10 w-full flex items-center">
            {/* Horizontal rule lines */}
            <div className="absolute inset-x-0 h-0.5 bg-amber-500/30 top-1/2 -translate-y-1/2" />
            
            {/* Ticks */}
            <div className="absolute inset-x-0 top-0 bottom-0 flex justify-between items-center px-1 pointer-events-none opacity-40">
              {Array.from({ length: 41 }).map((_, i) => (
                <div
                  key={i}
                  className={`bg-amber-400 ${i % 5 === 0 ? 'h-5 w-0.5' : 'h-2.5 w-px'}`}
                />
              ))}
            </div>

            {/* Sliding Red Frequency Pointer Needle */}
            <div
              className="absolute top-0 bottom-0 -ml-1 flex flex-col items-center justify-center transition-all duration-300 pointer-events-none z-20"
              style={{ left: `${needlePercent}%` }}
            >
              <div className="w-1 h-full bg-[#FF3B30] shadow-[0_0_8px_#FF3B30] rounded-full" />
              <div className="absolute -top-1 w-2.5 h-1.5 bg-[#FF3B30] rounded-t-xs" />
              <div className="absolute -bottom-1 w-2.5 h-1.5 bg-[#FF3B30] rounded-b-xs" />
            </div>
          </div>

          {/* City and Country, Local Time, Genre Category */}
          <div className="relative z-10 mt-2 pt-2 border-t border-amber-500/20 flex items-center justify-between text-xs">
            <span className="text-slate-200 font-medium truncate max-w-[160px]">
              {activeStation.city}, {activeStation.country}
            </span>
            <div className="flex items-center gap-3 font-mono text-[11px] text-amber-200/80">
              <span>{getStationLocalTime(activeStation)}</span>
              <span className="truncate max-w-[110px]">{activeStation.genre}</span>
            </div>
          </div>
        </div>

        {/* Bottom Section: Acoustic Perforated Speaker Holes Grille + Controls */}
        <div className="grid grid-cols-12 gap-4 items-center pt-1">
          {/* Left: Perforated Acoustic Dots Grille */}
          <div className="col-span-7 rounded-xl bg-[#111317] border border-white/5 p-3 flex flex-col justify-center h-[96px]">
            {/* Dot Matrix Pattern */}
            <div className="grid grid-cols-12 gap-1.5 my-auto px-1 py-1">
              {Array.from({ length: 48 }).map((_, i) => (
                <span
                  key={i}
                  className={`w-1.5 h-1.5 rounded-full mx-auto transition-colors duration-200 ${
                    isPlaying && i % 3 === 0
                      ? 'bg-amber-400/80 shadow-[0_0_4px_#f59e0b]'
                      : 'bg-zinc-800'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Right: Tactile Rotary Control Group (1/3 width) */}
          <div className="col-span-5 flex flex-col justify-between h-[110px] gap-2">
            {/* Playback Transport Buttons */}
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={onPrevStation}
                aria-label="Previous station"
                className="h-8 w-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-slate-200 flex items-center justify-center cursor-pointer transition-colors border border-white/10 active:scale-95"
              >
                <SkipBack className="h-3.5 w-3.5 fill-current" />
              </button>

              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Pause broadcast' : 'Play broadcast'}
                className="h-9 w-9 rounded-full bg-[#FF5A1F] hover:bg-[#FF703D] text-black font-bold flex items-center justify-center cursor-pointer transition-transform active:scale-95 shadow-[0_0_12px_rgba(255,90,31,0.5)]"
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4 fill-current" />
                ) : (
                  <Play className="h-4 w-4 fill-current translate-x-0.5" />
                )}
              </button>

              <button
                type="button"
                onClick={onNextStation}
                aria-label="Next station"
                className="h-8 w-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-slate-200 flex items-center justify-center cursor-pointer transition-colors border border-white/10 active:scale-95"
              >
                <SkipForward className="h-3.5 w-3.5 fill-current" />
              </button>
            </div>

            {/* Volume Control Strip */}
            <div className="flex items-center justify-between px-2 py-1.5 rounded-lg bg-zinc-900 border border-white/10">
              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="h-3.5 w-3.5 text-red-400" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-amber-400" />
                )}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={effectiveVol}
                onChange={(e) => {
                  onVolumeChange(parseFloat(e.target.value));
                  if (isMuted) setIsMuted(false);
                }}
                className="w-16 h-1 accent-[#FF5A1F] cursor-pointer"
                aria-label="Volume level"
              />
              <span className="font-mono text-[10px] text-slate-300 tabular-nums">
                {volumePercent}%
              </span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

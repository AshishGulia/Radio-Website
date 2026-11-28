import { useState } from 'react';
import { Play, Pause, SkipBack, SkipForward } from 'lucide-react';
import { getStationLocalTime, type RadioStation } from '../../data/stations';

interface CassetteDeckRadioProps {
  activeStation: RadioStation;
  isPlaying: boolean;
  volume: number;
  onTogglePlay: () => void;
  onPrevStation: () => void;
  onNextStation: () => void;
  onVolumeChange: (vol: number) => void;
}

export function CassetteDeckRadio({
  activeStation,
  isPlaying,
  volume,
  onTogglePlay,
  onPrevStation,
  onNextStation,
  onVolumeChange,
}: CassetteDeckRadioProps) {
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
      {/* 4:3 Stage matching straight-on front-facing champagne gold cassette */}
      <section
        aria-label="Interactive Vintage Gold Cassette"
        className="relative w-full aspect-[4/3] max-w-xl"
      >
        {/* Crystal-clear champagne-gold transparent audio cassette with outer black background removed */}
        <img
          src="https://lh3.googleusercontent.com/aida/ALJJyrBOWSK0peYkiFbYjXozbORFk2TNjHAG4zG1e5TvvD42osczig6cpXO1nCU_qY3iqf5ZddwjtA7qO8eV8KOYQa_0PWHNf1k594bqbMNWqSRQg4Sgm6bhrJfY_XYac7R_IphjopDoToq7-zW8E4s1yZ_uihrsrIiydpzmj8F_hKmUu-5SviQMH_j9lvhlR82oMu_4mxMiSEcanhZlUmgQuyuda5Ai0V48wa1d4NEMdMvlKuSLF9SjUnXijT_m8UbeMK0"
          alt="Front view of a crystal-clear champagne-gold transparent audio cassette"
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain select-none pointer-events-none drop-shadow-[0_20px_40px_rgba(0,0,0,0.85)]"
          style={{
            clipPath: 'inset(10.2% 5.5% 11.5% 5.7% round 22px)',
          }}
        />

        {/* Left Spinning Cassette Inner Circle Reel Overlay (Aligned with left white reel hub) */}
        <div
          aria-hidden="true"
          className="absolute left-[30.8%] top-[52.5%] w-[18.75%] aspect-square -translate-x-1/2 -translate-y-1/2 pointer-events-none flex items-center justify-center z-10"
        >
          <svg
            viewBox="0 0 100 100"
            className="reel-rotor w-full h-full drop-shadow-[0_0_5px_rgba(232,193,119,0.45)]"
          >
            {/* Outer edge of the white reel hub */}
            <circle
              cx="50"
              cy="50"
              r="48"
              fill="none"
              stroke="rgba(232,193,119,0.6)"
              strokeWidth="1.8"
              strokeDasharray="10 8"
            />
            {/* Middle sprocket window ring aligned with the white circle slots */}
            <circle
              cx="50"
              cy="50"
              r="35"
              fill="none"
              stroke="#FFF6E0"
              strokeWidth="5"
              strokeDasharray="5.5 5.5"
              opacity="0.9"
            />
            {/* Inner spindle ring at the edge of the center hole */}
            <circle
              cx="50"
              cy="50"
              r="21"
              fill="none"
              stroke="#E8C177"
              strokeWidth="2.2"
            />
            {/* 6 Rotating Inner Drive Teeth protruding into the center hole */}
            <line x1="50" y1="12" x2="50" y2="22" stroke="#FFF6E0" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="50" y1="78" x2="50" y2="88" stroke="#FFF6E0" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="12" y1="50" x2="22" y2="50" stroke="#FFF6E0" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="78" y1="50" x2="88" y2="50" stroke="#FFF6E0" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="23" y1="23" x2="30" y2="30" stroke="#E8C177" strokeWidth="3" strokeLinecap="round" />
            <line x1="70" y1="70" x2="77" y2="77" stroke="#E8C177" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>

        {/* Right Spinning Cassette Inner Circle Reel Overlay (Aligned with right white reel hub) */}
        <div
          aria-hidden="true"
          className="absolute left-[68.8%] top-[52.5%] w-[18.75%] aspect-square -translate-x-1/2 -translate-y-1/2 pointer-events-none flex items-center justify-center z-10"
        >
          <svg
            viewBox="0 0 100 100"
            className="reel-rotor w-full h-full drop-shadow-[0_0_5px_rgba(232,193,119,0.45)]"
          >
            {/* Outer edge of the white reel hub */}
            <circle
              cx="50"
              cy="50"
              r="48"
              fill="none"
              stroke="rgba(232,193,119,0.6)"
              strokeWidth="1.8"
              strokeDasharray="10 8"
            />
            {/* Middle sprocket window ring aligned with the white circle slots */}
            <circle
              cx="50"
              cy="50"
              r="35"
              fill="none"
              stroke="#FFF6E0"
              strokeWidth="5"
              strokeDasharray="5.5 5.5"
              opacity="0.9"
            />
            {/* Inner spindle ring at the edge of the center hole */}
            <circle
              cx="50"
              cy="50"
              r="21"
              fill="none"
              stroke="#E8C177"
              strokeWidth="2.2"
            />
            {/* 6 Rotating Inner Drive Teeth protruding into the center hole */}
            <line x1="50" y1="12" x2="50" y2="22" stroke="#FFF6E0" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="50" y1="78" x2="50" y2="88" stroke="#FFF6E0" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="12" y1="50" x2="22" y2="50" stroke="#FFF6E0" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="78" y1="50" x2="88" y2="50" stroke="#FFF6E0" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="23" y1="23" x2="30" y2="30" stroke="#E8C177" strokeWidth="3" strokeLinecap="round" />
            <line x1="70" y1="70" x2="77" y2="77" stroke="#E8C177" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>

        {/* Top Central Glassy Strip: Displaying ONLY FM name, frequency, city & country, local time, and genre */}
        <div className="cassette-glass rounded px-2.5 sm:px-4 py-1 flex items-center justify-between gap-2 absolute left-[10.8%] right-[10.8%] top-[30.5%] bottom-[59.5%] overflow-hidden border border-[#E8C177]/40 shadow-lg z-20">
          {/* Left: FM Name & City, Country */}
          <div className="flex flex-col min-w-0 max-w-[38%] text-left">
            <span className="font-display font-bold text-xs sm:text-sm text-[#FDF4DC] truncate">
              {activeStation.name}
            </span>
            <span className="font-body text-[10px] sm:text-[11px] text-[#E8C177]/85 truncate">
              {activeStation.city}, {activeStation.country}
            </span>
          </div>

          {/* Center: Frequency */}
          <div className="shrink-0 text-center px-1">
            <h1 className="font-display text-sm sm:text-lg font-black text-[#E8C177] tabular-nums tracking-tight drop-shadow-[0_1px_4px_rgba(232,193,119,0.3)]">
              {activeStation.frequency}
            </h1>
          </div>

          {/* Right: Local Time & Genre Category */}
          <div className="flex flex-col min-w-0 max-w-[38%] text-right">
            <span className="font-mono text-[10px] sm:text-xs text-[#E8C177] font-semibold tabular-nums">
              {getStationLocalTime(activeStation)}
            </span>
            <span className="font-body text-[10px] sm:text-[11px] text-[#D1C5B4] truncate">
              {activeStation.genre}
            </span>
          </div>
        </div>

        {/* Top Center Rotary Brushed-Brass Volume Knob (Shifted to top center guide hole) */}
        <div className="absolute left-1/2 top-[22.5%] -translate-x-1/2 -translate-y-1/2 z-20 flex items-center justify-center">
          <button
            type="button"
            onClick={handleKnobClick}
            aria-label={`Adjust volume (${volumePercent}%)`}
            title={`Volume: ${volumePercent}% (Click to cycle volume)`}
            className="w-6.5 h-6.5 sm:w-7.5 sm:h-7.5 rounded-full brushed-brass border-2 border-[#E8C177] flex items-center justify-center cursor-pointer transition-transform duration-100 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E8C177] shadow-[0_2px_8px_rgba(0,0,0,0.7)] hover:scale-105 active:scale-95"
            style={{ transform: `rotate(${knobAngle}deg)` }}
          >
            <span className="w-0.5 h-2 rounded-full bg-[#16130E] -translate-y-1.5 shadow-xs" />
          </button>
        </div>

        {/* Bottom 3 Media Buttons without background, shifted slightly below by 2mm */}
        <div className="bg-transparent border-0 shadow-none px-6 sm:px-10 py-1.5 flex items-center justify-between absolute left-[10.8%] right-[10.8%] top-[66.6%] bottom-[17.4%] z-20">
          {/* Left: Previous Station Button */}
          <button
            type="button"
            onClick={onPrevStation}
            aria-label="Previous station"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded brushed-brass-key text-black border border-[#E8C177] flex items-center justify-center transition-all duration-100 cursor-pointer active:scale-95 shadow-md hover:scale-105"
          >
            <SkipBack className="h-4 w-4 fill-current" />
          </button>

          {/* Center: Play / Pause Button */}
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause broadcast' : 'Play broadcast'}
            aria-pressed={isPlaying}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded brushed-brass-key text-black border border-[#E8C177] flex items-center justify-center transition-all duration-100 cursor-pointer active:scale-95 shadow-md hover:scale-105"
          >
            {isPlaying ? (
              <Pause className="h-4.5 w-4.5 fill-current" />
            ) : (
              <Play className="h-4.5 w-4.5 fill-current" />
            )}
          </button>

          {/* Right: Next Station Button */}
          <button
            type="button"
            onClick={onNextStation}
            aria-label="Next station"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded brushed-brass-key text-black border border-[#E8C177] flex items-center justify-center transition-all duration-100 cursor-pointer active:scale-95 shadow-md hover:scale-105"
          >
            <SkipForward className="h-4 w-4 fill-current" />
          </button>
        </div>
      </section>
    </div>
  );
}

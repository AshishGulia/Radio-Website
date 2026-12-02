import { useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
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

function BrassScrew() {
  return (
    <span
      aria-hidden="true"
      className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full brushed-brass border border-[#5A4218] flex items-center justify-center shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_1px_2px_rgba(0,0,0,0.85)]"
    >
      <span className="w-1.5 h-[1px] bg-[#2D1F08] rotate-45 block" />
    </span>
  );
}

function CassetteReel({ isPlaying, tapeFillPercent }: { isPlaying: boolean; tapeFillPercent: number }) {
  return (
    <div className="relative w-16 h-16 sm:w-24 sm:h-24 flex items-center justify-center">
      {/* Dark Magnetic Tape Roll Pancake */}
      <div
        aria-hidden="true"
        className="absolute rounded-full border border-[#4D381B]/60 shadow-[inset_0_0_12px_rgba(0,0,0,0.9)]"
        style={{
          width: `${tapeFillPercent}%`,
          height: `${tapeFillPercent}%`,
          background:
            'repeating-radial-gradient(circle at center, #1F1711 0px, #1F1711 2px, #2D2117 2.5px, #18110C 4px)',
        }}
      />

      {/* Spinning Ivory & Champagne-Gold Sprocket Hub */}
      <svg
        viewBox="0 0 100 100"
        className="reel-rotor relative z-10 w-[56%] h-[56%] drop-shadow-[0_0_8px_rgba(232,193,119,0.45)]"
        style={{
          animationPlayState: isPlaying ? 'running' : 'paused',
        }}
      >
        {/* Outer Hub Flange */}
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="#14100B"
          stroke="#E8C177"
          strokeWidth="3.5"
        />
        {/* Inner Translucent Spokes Ring */}
        <circle
          cx="50"
          cy="50"
          r="34"
          fill="none"
          stroke="#FFF6E0"
          strokeWidth="6"
          strokeDasharray="9 8.8"
          opacity="0.92"
        />
        {/* Spindle Bore */}
        <circle
          cx="50"
          cy="50"
          r="20"
          fill="#060504"
          stroke="#C8A45D"
          strokeWidth="2.5"
        />
        {/* 6 Inner Drive Teeth */}
        <line x1="50" y1="27" x2="50" y2="35" stroke="#FFF6E0" strokeWidth="4" strokeLinecap="round" />
        <line x1="50" y1="65" x2="50" y2="73" stroke="#FFF6E0" strokeWidth="4" strokeLinecap="round" />
        <line x1="30" y1="38.5" x2="37" y2="42.5" stroke="#FFF6E0" strokeWidth="4" strokeLinecap="round" />
        <line x1="63" y1="57.5" x2="70" y2="61.5" stroke="#FFF6E0" strokeWidth="4" strokeLinecap="round" />
        <line x1="70" y1="38.5" x2="63" y2="42.5" stroke="#FFF6E0" strokeWidth="4" strokeLinecap="round" />
        <line x1="37" y1="57.5" x2="30" y2="61.5" stroke="#FFF6E0" strokeWidth="4" strokeLinecap="round" />
      </svg>
    </div>
  );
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
    <div className="relative w-full max-w-[360px] sm:max-w-[500px] md:max-w-[540px] mx-auto flex flex-col items-center justify-center py-2 select-none">
      {/* Authentic 1982 Champagne-Gold Translucent Acrylic Audio Cassette */}
      <section
        aria-label="Interactive Vintage Champagne Gold Cassette Player"
        className="relative w-full rounded-2xl p-2.5 sm:p-4 overflow-hidden border border-[#E8C177]/75 shadow-[0_24px_60px_rgba(0,0,0,0.92),inset_0_1px_2px_rgba(255,248,224,0.65)]"
        style={{
          background:
            'linear-gradient(150deg, rgba(232,193,119,0.28) 0%, rgba(122,92,42,0.34) 24%, rgba(34,25,14,0.92) 55%, rgba(18,13,8,0.98) 100%)',
        }}
      >
        {/* Diagonal Polished Acrylic Glass Sheen */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(132deg, rgba(255,250,235,0.22) 0%, rgba(255,244,214,0.06) 28%, transparent 32%, transparent 66%, rgba(232,193,119,0.08) 100%)',
          }}
        />

        {/* 4 Precision Corner Brass Screws */}
        <div className="absolute top-2 left-2 z-20"><BrassScrew /></div>
        <div className="absolute top-2 right-2 z-20"><BrassScrew /></div>
        <div className="absolute bottom-2 left-2 z-20"><BrassScrew /></div>
        <div className="absolute bottom-2 right-2 z-20"><BrassScrew /></div>

        {/* Inner Molded Cassette Frame */}
        <div className="relative z-10 rounded-xl border border-[#E8C177]/45 bg-black/45 p-2.5 sm:p-3.5 space-y-2.5 sm:space-y-3 shadow-[inset_0_2px_10px_rgba(0,0,0,0.85)]">
          {/* Silkscreen Cassette Metadata Header */}
          <div className="flex items-center justify-between px-1 text-[9px] sm:text-[10px] font-mono tracking-widest text-[#E8C177]/80 uppercase">
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center justify-center w-4 h-4 rounded-xs bg-[#E8C177] text-black font-black text-[9px]">
                A
              </span>
              <span>HIGH BIAS CrO2</span>
            </div>
            <span className="tabular-nums">90 MIN · STEREO</span>
          </div>

          {/* Top Central Frosted Glass FM Station Label Strip */}
          <div className="cassette-glass rounded-lg px-2.5 sm:px-4 py-2 flex items-center justify-between gap-2 overflow-hidden border border-[#E8C177]/45">
            {/* Left: Station Name & Location */}
            <div className="flex flex-col min-w-0 max-w-[38%] text-left">
              <span className="font-display font-bold text-xs sm:text-sm text-[#FDF4DC] truncate">
                {activeStation.name}
              </span>
              <span className="font-body text-[10px] sm:text-[11px] text-[#E8C177]/85 truncate">
                {activeStation.city}, {activeStation.country}
              </span>
            </div>

            {/* Center: Tabular Frequency */}
            <div className="shrink-0 text-center px-1">
              <h1 className="font-display text-base sm:text-xl font-black text-[#E8C177] tabular-nums tracking-tight drop-shadow-[0_1px_6px_rgba(232,193,119,0.4)]">
                {activeStation.frequency}
              </h1>
            </div>

            {/* Right: Local Time & Genre */}
            <div className="flex flex-col min-w-0 max-w-[38%] text-right">
              <span className="font-mono text-[10px] sm:text-xs text-[#E8C177] font-semibold tabular-nums">
                {getStationLocalTime(activeStation)}
              </span>
              <span className="font-body text-[10px] sm:text-[11px] text-[#D1C5B4] truncate">
                {activeStation.genre}
              </span>
            </div>
          </div>

          {/* Center Magnetic Tape Window with Dual Spinning Reels */}
          <div className="relative rounded-xl border border-[#E8C177]/40 bg-[#090705] px-3 sm:px-6 py-2.5 sm:py-3.5 overflow-hidden shadow-[inset_0_4px_16px_rgba(0,0,0,0.96)]">
            {/* Subtle Metallic Backplate Grid inside Tape Cavity */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-2 h-[2px] bg-gradient-to-r from-transparent via-[#5E4520]/70 to-transparent"
            />

            <div className="relative z-10 flex items-center justify-between gap-2 sm:gap-4">
              {/* Left Supply Reel */}
              <CassetteReel isPlaying={isPlaying} tapeFillPercent={94} />

              {/* Center Viewing Bridge & Vintage Tape Scale */}
              <div className="flex-1 flex flex-col items-center justify-center gap-1.5 min-w-0">
                <div className="w-full h-9 sm:h-11 rounded-md border border-[#E8C177]/35 bg-black/85 flex flex-col items-center justify-center px-2 shadow-inner">
                  <div className="w-full flex items-center justify-between text-[8px] sm:text-[9px] font-mono text-[#E8C177]/70 tabular-nums">
                    <span>100</span>
                    <span>50</span>
                    <span>0</span>
                  </div>
                  <div className="w-full flex items-center justify-between mt-1 px-0.5">
                    {Array.from({ length: 11 }).map((_, idx) => (
                      <span
                        key={idx}
                        className={`w-px ${idx % 5 === 0 ? 'h-2.5 bg-[#E8C177]/80' : 'h-1.5 bg-[#E8C177]/35'}`}
                      />
                    ))}
                  </div>
                </div>
                <span className="text-[9px] font-mono uppercase tracking-widest text-[#E8C177]/75">
                  {isPlaying ? 'TAPE RUNNING' : 'STANDBY'}
                </span>
              </div>

              {/* Right Take-up Reel */}
              <CassetteReel isPlaying={isPlaying} tapeFillPercent={78} />
            </div>
          </div>

          {/* Bottom Raised Trapezoid Capstan Housing with Brass Controls & Volume Knob */}
          <div className="mx-auto w-[92%] sm:w-[86%] rounded-t-xl rounded-b-md border border-[#E8C177]/50 bg-gradient-to-b from-[#1D160E] to-[#0E0A06] px-3 sm:px-5 py-2 sm:py-2.5 shadow-[inset_0_1px_1px_rgba(255,244,214,0.28),0_6px_16px_rgba(0,0,0,0.85)]">
            <div className="flex items-center justify-between gap-2 sm:gap-4">
              {/* Left: Rotary Brushed-Brass Volume Knob + Readout */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleKnobClick}
                  aria-label={`Adjust volume (${volumePercent}%)`}
                  title={`Volume: ${volumePercent}% (Click to cycle)`}
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-full brushed-brass border-2 border-[#E8C177] flex items-center justify-center cursor-pointer transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E8C177]"
                  style={{ transform: `rotate(${knobAngle}deg)` }}
                >
                  <span className="w-0.5 h-2.5 rounded-full bg-[#14100A] -translate-y-1.5" />
                </button>
                <div className="flex flex-col text-left">
                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    className="inline-flex items-center gap-1 text-[#E8C177] hover:text-white cursor-pointer"
                    title={isMuted ? 'Unmute' : 'Mute'}
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX className="w-3 h-3 text-red-400" />
                    ) : (
                      <Volume2 className="w-3 h-3" />
                    )}
                    <span className="font-mono text-[10px] sm:text-[11px] font-bold tabular-nums">
                      {isMuted ? 'MUTE' : `${volumePercent}%`}
                    </span>
                  </button>
                </div>
              </div>

              {/* Center/Right: 3 Tactile Brushed-Brass Transport Keys */}
              <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={onPrevStation}
                  aria-label="Previous station"
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded brushed-brass-key text-black border border-[#E8C177] flex items-center justify-center transition-all duration-100 cursor-pointer active:scale-95 hover:scale-105 shadow-md"
                >
                  <SkipBack className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-current" />
                </button>

                <button
                  type="button"
                  onClick={onTogglePlay}
                  aria-label={isPlaying ? 'Pause broadcast' : 'Play broadcast'}
                  aria-pressed={isPlaying}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded brushed-brass-key text-black border border-[#E8C177] flex items-center justify-center transition-all duration-100 cursor-pointer active:scale-95 hover:scale-105 shadow-md"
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
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded brushed-brass-key text-black border border-[#E8C177] flex items-center justify-center transition-all duration-100 cursor-pointer active:scale-95 hover:scale-105 shadow-md"
                >
                  <SkipForward className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-current" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

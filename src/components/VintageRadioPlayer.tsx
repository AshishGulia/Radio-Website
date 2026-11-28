import { useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import type { RadioStation } from '../data/stations';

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
    <div className="relative w-full max-w-xl mx-auto flex flex-col items-center justify-center py-4 select-none">
      {/* Background dark global map aura & accumulating wave signals flowing into radio */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden">
        <div className="absolute w-[500px] h-[500px] rounded-full bg-gradient-to-r from-[#E8C177]/15 via-[#FF5A1F]/10 to-transparent blur-3xl animate-pulse" />
        <div className="absolute w-72 h-72 rounded-full border border-[#E8C177]/25 animate-ping opacity-25" style={{ animationDuration: '4s' }} />
        <div className="absolute w-96 h-96 rounded-full border border-[#FF5A1F]/20 animate-ping opacity-20" style={{ animationDuration: '6s', animationDelay: '1s' }} />
      </div>

      <section aria-label="Interactive Vintage Radio Nerve Player" className="relative pt-20 pb-4 w-full z-10">
        {/* Sleek, Extended Telescopic Antenna mounted on Top-Left with Radiating Signal Waves */}
        <div aria-hidden="true" className="absolute left-14 -top-6 w-1 h-48 origin-bottom rotate-[32deg] rounded-full telescopic-antenna z-0">
          {/* Antenna Tip with Radiating Signal Pulses */}
          <div className="absolute -top-2 -left-1 w-3 h-3 rounded-full brushed-brass shadow-[0_0_14px_#E8C177]">
            <span className="absolute -inset-3 rounded-full border border-[#E8C177] animate-ping opacity-75 pointer-events-none" style={{ animationDuration: '1.8s' }} />
            <span className="absolute -inset-6 rounded-full border border-[#FF5A1F] animate-ping opacity-50 pointer-events-none" style={{ animationDuration: '2.5s', animationDelay: '0.6s' }} />
          </div>
        </div>

        {/* Top Knurled 3D Brass Knobs on Chassis Edge */}
        <div className="flex items-end justify-between px-12 relative z-10">
          <div className="w-9 h-4 rounded-t-sm brushed-brass border-x border-t border-[#E8C177]" />
          <div className="w-9 h-4 rounded-t-sm brushed-brass border-x border-t border-[#E8C177]" />
        </div>

        {/* Radio Chassis Outer Frame */}
        <div className="relative z-10">
          {/* Left & Right Side 3D Strap Lugs */}
          <div aria-hidden="true" className="absolute -left-2 top-8 w-2 h-4 rounded-l-sm brushed-brass" />
          <div aria-hidden="true" className="absolute -right-2 top-8 w-2 h-4 rounded-r-sm brushed-brass" />

          <div className="rounded-xl chassis-leather border border-[#E8C177]/70 p-3 sm:p-4 shadow-2xl">
            {/* Inner Golden Trim Border */}
            <div className="rounded-lg border border-[#E8C177]/50 p-3 sm:p-4 grid grid-cols-12 gap-3 sm:gap-4 bg-black/40">

              {/* LEFT COLUMN: Taller Speaker Mesh (~2/3) + Volume Knob (~1/3) */}
              <div className="col-span-5 flex flex-col gap-3">
                {/* Speaker Mesh Grille with live audio reactive pulse */}
                <div
                  aria-label="Radio speaker grille"
                  className="speaker-mesh rounded-md min-h-[212px] w-full flex items-center justify-center relative overflow-hidden border border-[#E8C177]/30"
                >
                  <div
                    className={`w-16 h-16 rounded-full border border-[#E8C177]/40 transition-transform duration-300 ${
                      isPlaying ? 'scale-110 bg-[#E8C177]/15 shadow-[0_0_24px_rgba(232,193,119,0.4)] animate-pulse' : 'scale-95 opacity-40'
                    }`}
                  />
                  <div className="absolute bottom-2 left-2 text-[10px] font-mono text-[#E8C177] uppercase tracking-widest font-semibold">
                    NERVE-HiFi
                  </div>
                </div>

                {/* Bottom-Left Volume Knob Compartment with Volume Navigation Marks */}
                <div className="rounded-md bg-dark-surface border border-[#E8C177]/40 py-2.5 px-2 flex flex-col items-center justify-center gap-1.5">
                  <div className="flex items-center justify-between w-full px-1 text-[9px] font-mono text-[#E8C177]/75">
                    <span>MIN</span>
                    <span className="text-[#E8C177] font-bold">VOLUME</span>
                    <span>MAX</span>
                  </div>

                  {/* Volume Knob with Golden Indicator Notch */}
                  <div className="relative flex items-center justify-center my-1">
                    {/* Tick marks around volume knob */}
                    <div className="absolute -inset-2 rounded-full border border-dashed border-[#E8C177]/30 pointer-events-none animate-spin" style={{ animationDuration: '60s' }} />

                    <button
                      type="button"
                      onClick={handleKnobClick}
                      aria-label={`Adjust volume (${volumePercent}%)`}
                      title={`Volume: ${volumePercent}% (Click to navigate/cycle volume)`}
                      className="w-14 h-14 rounded-full brushed-brass border-2 border-[#E8C177] flex items-center justify-center cursor-pointer transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E8C177] shadow-[0_4px_12px_rgba(0,0,0,0.8)] relative"
                    >
                      {/* Rotating volume index needle / mark */}
                      <div
                        className="absolute inset-0 flex items-start justify-center pt-1 transition-transform duration-200 pointer-events-none"
                        style={{ transform: `rotate(${knobAngle}deg)` }}
                      >
                        <span className="w-1.5 h-4 rounded-full bg-[#111] border border-[#E8C177] shadow-[0_0_8px_#E8C177]" />
                      </div>
                      <div className="w-5 h-5 rounded-full bg-black/80 border border-[#E8C177]/60 flex items-center justify-center z-10">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E8C177]" />
                      </div>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 w-full justify-center">
                    <button
                      type="button"
                      onClick={() => setIsMuted((m) => !m)}
                      className="text-[#E8C177] hover:text-white transition-colors cursor-pointer"
                      title={isMuted ? 'Unmute' : 'Mute'}
                    >
                      {isMuted || volume === 0 ? <VolumeX className="h-3.5 w-3.5 text-red-400" /> : <Volume2 className="h-3.5 w-3.5" />}
                    </button>
                    <span className="font-mono text-[11px] text-[#E8C177] font-bold tabular-nums">
                      {isMuted ? 'MUTED' : `${volumePercent}%`}
                    </span>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: Upper Display (~1/2) + Lower 3 Media Keys (~1/2) */}
              <div className="col-span-7 flex flex-col justify-between gap-3">
                {/* Recessed Matte-Black Station & Now Playing Display with Golden Accent Lines */}
                <div className="display-bezel rounded-md px-4 py-3.5 flex flex-col items-center justify-center text-center min-h-[164px] gap-1 relative overflow-hidden border border-[#E8C177]/40">
                  <div className="absolute top-1.5 right-2 flex items-center gap-1">
                    <span className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-[#FF5A1F] animate-ping' : 'bg-amber-700'}`} />
                    <span className="font-mono text-[9px] text-[#E8C177]">{isPlaying ? 'LIVE' : 'STANDBY'}</span>
                  </div>

                  <span id="station-status" className="font-label text-[11px] text-[#E8C177] uppercase tracking-widest font-semibold">
                    {isPlaying ? 'Now Playing • ON AIR' : 'Radio Nerve • Standby'}
                  </span>
                  
                  <h1 className="font-display text-3xl font-bold text-[#E8C177] tabular-nums tracking-tight drop-shadow-[0_2px_8px_rgba(232,193,119,0.3)]">
                    {activeStation.frequency}
                  </h1>

                  <p className="font-body text-xs text-[#E8C177]/85 truncate max-w-full font-medium">
                    {activeStation.country} • {activeStation.genre}
                  </p>

                  <div className="w-full pt-2 mt-1 border-t border-[#E8C177]/30 flex flex-col gap-0.5">
                    <h2 className="font-title text-xs font-semibold text-[#E8C177] truncate">
                      {activeStation.name}
                    </h2>
                    <p className="font-body text-[11px] text-[#E8C177]/75 truncate">
                      {activeStation.city}, {activeStation.country} • Bitrate: {activeStation.bitrate}
                    </p>
                  </div>
                </div>

                {/* Horizontal Golden Trim Divider */}
                <div className="h-px w-full bg-[#E8C177]/50" />

                {/* Lower-Right 3 Radial Brushed-Gold Media Buttons */}
                <div className="py-1 flex items-center justify-center">
                  <div className="grid grid-cols-3 gap-3 w-full max-w-[220px]">
                    {/* Previous Button */}
                    <button
                      type="button"
                      onClick={onPrevStation}
                      aria-label="Previous station"
                      className="w-full aspect-square rounded brushed-brass-key text-dark-on-primary-container border border-[#E8C177] flex items-center justify-center transition-all duration-150 cursor-pointer hover:scale-105 active:scale-95 shadow-md"
                    >
                      <SkipBack className="h-4 w-4 fill-current text-black" />
                    </button>

                    {/* Play / Pause Button */}
                    <button
                      type="button"
                      onClick={onTogglePlay}
                      aria-label={isPlaying ? 'Pause broadcast' : 'Play broadcast'}
                      aria-pressed={isPlaying}
                      className="w-full aspect-square rounded brushed-brass-key text-dark-on-primary-container border border-[#E8C177] flex items-center justify-center transition-all duration-150 cursor-pointer hover:scale-105 active:scale-95 shadow-md"
                    >
                      {isPlaying ? (
                        <Pause className="h-4 w-4 fill-current text-black" />
                      ) : (
                        <Play className="h-4 w-4 fill-current text-black" />
                      )}
                    </button>

                    {/* Next Button */}
                    <button
                      type="button"
                      onClick={onNextStation}
                      aria-label="Next station"
                      className="w-full aspect-square rounded brushed-brass-key text-dark-on-primary-container border border-[#E8C177] flex items-center justify-center transition-all duration-150 cursor-pointer hover:scale-105 active:scale-95 shadow-md"
                    >
                      <SkipForward className="h-4 w-4 fill-current text-black" />
                    </button>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* 3D Hardware Rubber Feet */}
          <div className="flex items-start justify-between px-10">
            <div className="w-10 h-2.5 rounded-b-md bg-dark-surface border-x border-b border-[#E8C177]/40 shadow-md" />
            <div className="w-10 h-2.5 rounded-b-md bg-dark-surface border-x border-b border-[#E8C177]/40 shadow-md" />
          </div>
        </div>
      </section>
    </div>
  );
}

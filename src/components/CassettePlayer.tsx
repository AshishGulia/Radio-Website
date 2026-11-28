import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Disc } from 'lucide-react';
import type { RadioStation } from '../data/stations';

interface CassettePlayerProps {
  station: RadioStation;
  isPlaying: boolean;
  onTogglePlay: () => void;
}

function getCountryFlag(countryName: string): string {
  const map: Record<string, string> = {
    'Japan': '🇯🇵',
    'United Kingdom': '🇬🇧',
    'Great Britain': '🇬🇧',
    'United States': '🇺🇸',
    'USA': '🇺🇸',
    'India': '🇮🇳',
    'Brazil': '🇧🇷',
    'Germany': '🇩🇪',
    'France': '🇫🇷',
    'South Korea': '🇰🇷',
    'Canada': '🇨🇦',
    'Australia': '🇦🇺',
    'Italy': '🇮🇹',
    'Spain': '🇪🇸',
    'Kenya': '🇰🇪',
    'Argentina': '🇦🇷',
    'Mexico': '🇲🇽',
    'South Africa': '🇿🇦',
    'Russia': '🇷🇺',
    'China': '🇨🇳',
  };
  return map[countryName] || '🌍';
}

export function CassettePlayer({
  station,
  isPlaying,
  onTogglePlay,
}: CassettePlayerProps) {
  const [spinAngle, setSpinAngle] = useState(0);
  const animRef = useRef<number>(0);

  useEffect(() => {
    let lastTime = performance.now();
    const animate = (now: number) => {
      const dt = (now - lastTime) * 0.001;
      lastTime = now;
      if (isPlaying) {
        setSpinAngle((prev) => (prev + dt * 140) % 360);
      }
      animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [isPlaying]);

  const flag = getCountryFlag(station.country);

  return (
    <div className="flex flex-col items-center justify-center w-full my-6 select-none">
      {/* Real Analog Cassette Shell */}
      <div
        onClick={onTogglePlay}
        className="relative group cursor-pointer w-full max-w-[500px] aspect-[1.75/1] rounded-[22px] bg-gradient-to-b from-[#1E232D] via-[#12151C] to-[#080A0F] border-[3px] border-[#2E3544] p-5 shadow-[0_30px_80px_rgba(0,0,0,0.95)] transition-transform duration-200 hover:scale-[1.01]"
        title={isPlaying ? 'Click to pause' : 'Click to play'}
      >
        {/* Authentic Cassette Screws & Top Corner Notches */}
        <div className="absolute top-2 left-4 w-3 h-3 rounded-full bg-[#111] border border-zinc-500 shadow-inner flex items-center justify-center">
          <div className="w-2 h-0.5 bg-zinc-600 rotate-45" />
        </div>
        <div className="absolute top-2 right-4 w-3 h-3 rounded-full bg-[#111] border border-zinc-500 shadow-inner flex items-center justify-center">
          <div className="w-2 h-0.5 bg-zinc-600 -rotate-45" />
        </div>
        <div className="absolute bottom-2.5 left-10 w-2.5 h-2.5 rounded-full bg-[#111] border border-zinc-600 shadow-inner" />
        <div className="absolute bottom-2.5 right-10 w-2.5 h-2.5 rounded-full bg-[#111] border border-zinc-600 shadow-inner" />

        {/* Top cassette shell ridge / housing bevel */}
        <div className="absolute top-0 left-16 right-16 h-3 bg-black/40 rounded-b-lg border-b border-white/5 flex items-center justify-center gap-6">
          <div className="w-10 h-1 bg-white/10 rounded-full" />
          <div className="w-10 h-1 bg-white/10 rounded-full" />
        </div>

        {/* Classic Vintage Cassette Paper Sticker Label */}
        <div className="relative h-full w-full rounded-xl bg-gradient-to-r from-[#F5EFE6] via-[#EBE2D5] to-[#E2D8C9] p-4 text-zinc-900 shadow-2xl flex flex-col justify-between overflow-hidden border border-zinc-400/40">
          
          {/* Label Red/Blue Vintage Stripe Accents */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#D93838] via-[#386AD9] to-[#D93838] opacity-80" />

          {/* Label Header / Brand & Frequency */}
          <div className="flex items-center justify-between border-b border-zinc-400/40 pb-2 mt-1">
            <div className="flex items-center gap-2">
              <span className="font-display font-black text-xs tracking-widest text-zinc-900">
                MERIDIAN
              </span>
              <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-zinc-900 text-amber-400 shadow">
                HD-90
              </span>
            </div>
            <span className="font-mono text-xs text-zinc-700 font-bold bg-zinc-200/80 px-2 py-0.5 rounded">
              {station.frequency}
            </span>
          </div>

          {/* Center Details: Song Thumbnail, Station Name, Country & Flag */}
          <div className="flex items-center gap-3.5 my-1 px-1">
            {/* Song / Station Thumbnail */}
            <div className="relative h-15 w-15 shrink-0 rounded-lg overflow-hidden border-2 border-zinc-400/80 shadow-md bg-zinc-900">
              {station.image ? (
                <img
                  src={station.image}
                  alt={station.name}
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center bg-zinc-800 text-orange-500">
                  <Disc className="h-6 w-6" />
                </div>
              )}
            </div>

            {/* Station Name, Country & Flag */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-xs text-zinc-700 font-bold">
                <span className="text-base">{flag}</span>
                <span className="truncate uppercase tracking-wide">{station.country}</span>
              </div>
              <h3 className="text-sm font-black text-zinc-900 truncate mt-0.5">
                {station.name}
              </h3>
              <p className="text-[11px] text-zinc-600 font-medium truncate">
                {station.city} · {station.showTitle}
              </p>
            </div>
          </div>

          {/* Transparent Dark Tape Window with Spool Reels */}
          <div className="relative mx-auto w-[280px] h-12 rounded-lg bg-gradient-to-b from-[#0D0E12] via-[#050608] to-[#0D0E12] border-2 border-zinc-700/90 shadow-[inset_0_2px_8px_rgba(0,0,0,0.9)] flex items-center justify-between px-6 overflow-hidden">
            {/* Glass Reflection Gloss */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/15 via-transparent to-black/60 pointer-events-none" />

            {/* Scale markings on window */}
            <div className="absolute top-1 left-1/2 -translate-x-1/2 flex items-center gap-1 opacity-40">
              <div className="w-1 h-1 rounded-full bg-zinc-400" />
              <div className="w-1 h-1 rounded-full bg-zinc-400" />
              <div className="w-1 h-1 rounded-full bg-zinc-400" />
            </div>

            {/* Left Reel Spool (moving when playing) */}
            <div
              className="relative w-8 h-8 rounded-full border-[3px] border-zinc-400 bg-zinc-900 flex items-center justify-center shadow-lg"
              style={{ transform: `rotate(${spinAngle}deg)` }}
            >
              <div className="absolute w-5 h-5 rounded-full border border-dashed border-zinc-500" />
              <div className="w-2.5 h-2.5 rounded-full bg-zinc-200 shadow" />
              {/* Spool Teeth */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-full h-1 bg-zinc-400 rounded" />
                <div className="absolute w-1 h-full bg-zinc-400 rounded" />
              </div>
            </div>

            {/* Magnetic Brown Tape Ribbon connecting reels */}
            <div className="flex-1 mx-3 h-3 bg-[#24140B] border-y border-amber-950/80 flex items-center justify-center shadow-inner">
              <div className="w-full h-1.5 bg-[#3D2314] rounded-sm" />
            </div>

            {/* Right Reel Spool (moving when playing) */}
            <div
              className="relative w-8 h-8 rounded-full border-[3px] border-zinc-400 bg-zinc-900 flex items-center justify-center shadow-lg"
              style={{ transform: `rotate(${spinAngle}deg)` }}
            >
              <div className="absolute w-5 h-5 rounded-full border border-dashed border-zinc-500" />
              <div className="w-2.5 h-2.5 rounded-full bg-zinc-200 shadow" />
              {/* Spool Teeth */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-full h-1 bg-zinc-400 rounded" />
                <div className="absolute w-1 h-full bg-zinc-400 rounded" />
              </div>
            </div>
          </div>

          {/* Label Footer / Side A & Playing Status */}
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-600 pt-1 font-semibold">
            <span>SIDE A · STEREO</span>
            <span className="flex items-center gap-1.5 text-zinc-800">
              {isPlaying ? (
                <>
                  <span className="h-2 w-2 rounded-full bg-emerald-600 animate-ping" />
                  <span className="text-emerald-700 font-bold">PLAYING</span>
                </>
              ) : (
                <span className="text-zinc-500 font-medium">PAUSED</span>
              )}
            </span>
          </div>
        </div>

        {/* Center Overlay Play/Pause Hover Icon */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 rounded-[22px] backdrop-blur-[2px]">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FF5A1F] text-black shadow-2xl">
            {isPlaying ? (
              <Pause className="h-6 w-6 fill-current" />
            ) : (
              <Play className="h-6 w-6 fill-current translate-x-0.5" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef } from 'react';
import { Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { radioEngine } from '../audio/radioEngine';
import type { RadioStation } from '../data/stations';

interface CenterWavePlayerProps {
  station: RadioStation;
  stations: RadioStation[];
  isPlaying: boolean;
  onTogglePlay: () => void;
  onPrevStation: () => void;
  onNextStation: () => void;
  onSelectStation: (station: RadioStation) => void;
}

export function CenterWavePlayer({
  station,
  stations,
  isPlaying,
  onTogglePlay,
  onPrevStation,
  onNextStation,
  onSelectStation,
}: CenterWavePlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const size = 340;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const freqData = new Uint8Array(64);
    const smoothBins = new Float32Array(64);
    let energy = 0;
    let rafId = 0;
    let startTime = performance.now();

    const drawFrame = (now: number) => {
      const elapsed = (now - startTime) * 0.001;
      const active = isPlayingRef.current;
      const hasLive = active && radioEngine.getFrequencyData(freqData);

      const targetEnergy = active ? 1 : 0.18;
      energy += (targetEnergy - energy) * 0.08;

      ctx.clearRect(0, 0, size, size);
      const cx = size / 2;
      const cy = size / 2;
      const baseRadius = 66;

      // Subtle concentric radar guide circles
      ctx.save();
      [96, 128, 156].forEach((r, idx) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle =
          idx === 0
            ? 'rgba(255, 90, 31, 0.16)'
            : 'rgba(255, 255, 255, 0.06)';
        ctx.lineWidth = 1;
        ctx.stroke();
      });
      ctx.restore();

      // Update smoothed frequency bins
      for (let i = 0; i < 64; i++) {
        let raw = 0;
        if (hasLive) {
          raw = freqData[i % 48] / 255;
        } else if (active) {
          raw =
            0.35 +
            0.25 * Math.sin(elapsed * 4.2 + i * 0.35) +
            0.15 * Math.cos(elapsed * 2.8 - i * 0.2);
        } else {
          raw = prefersReducedMotion
            ? 0.08
            : 0.08 + 0.05 * Math.sin(elapsed * 1.4 + i * 0.25);
        }
        smoothBins[i] += (raw - smoothBins[i]) * 0.18;
      }

      // Draw 3 layered organic audio waves surrounding the center button
      const waveConfigs = [
        {
          radius: baseRadius + 18,
          amp: 24 * energy,
          speed: 2.3,
          freqA: 4,
          freqB: 7,
          color: 'rgba(255, 90, 31, 0.85)',
          width: 2.2,
        },
        {
          radius: baseRadius + 34,
          amp: 20 * energy,
          speed: -1.7,
          freqA: 5,
          freqB: 3,
          color: 'rgba(251, 146, 60, 0.45)',
          width: 1.5,
        },
        {
          radius: baseRadius + 50,
          amp: 16 * energy,
          speed: 1.2,
          freqA: 3,
          freqB: 6,
          color: 'rgba(248, 250, 252, 0.22)',
          width: 1.1,
        },
      ];

      waveConfigs.forEach((cfg, layerIdx) => {
        ctx.beginPath();
        const points = 96;
        for (let p = 0; p <= points; p++) {
          const angle = (p / points) * Math.PI * 2;
          const binIndex = Math.floor((p / points) * 48) % 48;
          const fftLift = smoothBins[binIndex] * cfg.amp;
          const harmonic = prefersReducedMotion
            ? 0
            : Math.sin(angle * cfg.freqA + elapsed * cfg.speed + layerIdx) *
                (4.5 * energy) +
              Math.cos(angle * cfg.freqB - elapsed * cfg.speed * 0.7) *
                (3 * energy);
          const r = cfg.radius + fftLift + harmonic;
          const x = cx + Math.cos(angle) * r;
          const y = cy + Math.sin(angle) * r;
          if (p === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = cfg.color;
        ctx.lineWidth = cfg.width;
        ctx.stroke();
      });

      // Radial spectrum bars tightly framing the center Play button
      const barCount = 56;
      for (let i = 0; i < barCount; i++) {
        const angle = (i / barCount) * Math.PI * 2 - Math.PI / 2;
        const binVal = smoothBins[(i * 2) % 48];
        const barLen = (active ? 6 : 3) + binVal * (active ? 34 : 10);
        const rInner = baseRadius + 6;
        const rOuter = rInner + barLen;

        const x1 = cx + Math.cos(angle) * rInner;
        const y1 = cy + Math.sin(angle) * rInner;
        const x2 = cx + Math.cos(angle) * rOuter;
        const y2 = cy + Math.sin(angle) * rOuter;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = active
          ? `rgba(255, ${Math.round(90 + binVal * 95)}, 31, ${0.42 + binVal * 0.55})`
          : 'rgba(148, 163, 184, 0.28)';
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="relative flex flex-col items-center justify-between rounded-2xl border border-zinc-300 dark:border-white/10 bg-white dark:bg-black p-6 h-full transition-colors">
      {/* Top readout */}
      <div className="w-full flex items-center justify-between text-xs text-slate-400">
        <span className="font-mono tabular-nums text-slate-300">
          {station.frequency}
        </span>
        <span>{isPlaying ? 'Streaming Live Audio' : 'Tuner Ready'}</span>
      </div>

      {/* Center-Front Large Play Button + Surrounding Animated Audio Waves */}
      <div className="relative flex items-center justify-center my-2 w-[300px] h-[300px] sm:w-[340px] sm:h-[340px]">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {/* Ambient radial glow behind Play button */}
        <div
          aria-hidden="true"
          className={`absolute h-36 w-36 rounded-full transition-opacity duration-300 pointer-events-none ${
            isPlaying
              ? 'bg-[#FF5A1F]/25 opacity-100 blur-2xl'
              : 'bg-white/5 opacity-40 blur-xl'
          }`}
        />

        {/* Large Center Play/Pause Button (decreased to 1/4 size) */}
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={
            isPlaying
              ? `Pause ${station.name}`
              : `Play ${station.name}`
          }
          aria-pressed={isPlaying}
          className={`group relative z-10 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2 focus-visible:ring-offset-black cursor-pointer ${
            isPlaying
              ? 'border-[#FF5A1F] bg-[#FF5A1F] text-black shadow-[0_0_14px_rgba(255,90,31,0.45)] scale-100 hover:scale-[1.03]'
              : 'border-white/25 bg-[#111111] text-slate-100 shadow-[0_4px_12px_rgba(0,0,0,0.65)] hover:border-[#FF5A1F]/70 hover:bg-[#1a1a1a] hover:scale-[1.03]'
          }`}
        >
          <span
            aria-hidden="true"
            className={`absolute inset-1 rounded-full border transition-colors ${
              isPlaying ? 'border-black/15' : 'border-white/10'
            }`}
          />
          {isPlaying ? (
            <Pause className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-current" strokeWidth={1.75} />
          ) : (
            <Play
              className="h-3.5 w-3.5 sm:h-4 sm:w-4 translate-x-0.5 fill-current"
              strokeWidth={1.75}
            />
          )}
        </button>
      </div>

      {/* Precision Frequency Dial Strip + Steppers */}
      <div className="w-full space-y-3">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onPrevStation}
            aria-label="Previous FM station"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/10 bg-[#0a0a0a] text-slate-300 hover:border-white/25 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] cursor-pointer"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </button>

          <div className="min-w-0 text-center">
            <p className="truncate text-sm font-semibold text-slate-100">
              {station.name}
            </p>
            <p className="truncate text-xs text-slate-400">
              {station.city} · {station.showTitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onNextStation}
            aria-label="Next FM station"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/10 bg-[#0a0a0a] text-slate-300 hover:border-white/25 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] cursor-pointer"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Clean frequency segments without button boxes */}
        <div
          className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-2 text-xs"
          role="group"
          aria-label="FM frequency segments"
        >
          {stations.map((item) => {
            const active = item.id === station.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectStation(item)}
                className={`font-mono text-xs transition-colors cursor-pointer focus-visible:outline-none ${
                  active
                    ? 'text-[#FF5A1F] font-semibold underline underline-offset-4'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {item.freqNumeric.toFixed(1)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

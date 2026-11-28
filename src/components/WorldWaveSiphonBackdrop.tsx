import { useEffect, useRef } from 'react';
import { geoNaturalEarth1, geoPath, geoGraticule10 } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import countriesAtlas from 'world-atlas/countries-110m.json';
import { COUNTRY_COORDINATES, cleanCountryName, type RadioStation } from '../data/stations';

interface WorldWaveSiphonBackdropProps {
  activeStation: RadioStation;
  isPlaying: boolean;
  designIndex?: number;
}

export function WorldWaveSiphonBackdrop({
  activeStation,
  isPlaying,
  designIndex = 0,
}: WorldWaveSiphonBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;
  const activeStationRef = useRef(activeStation);
  activeStationRef.current = activeStation;

  useEffect(() => {
    if (designIndex === 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const topo = countriesAtlas as unknown as Topology<{
      countries: GeometryCollection;
    }>;
    const worldGeo = feature(topo, topo.objects.countries);
    const graticule = geoGraticule10();

    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const updateDimensions = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = Math.max(520, parent.clientHeight);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    updateDimensions();
    const ro = new ResizeObserver(updateDimensions);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const render = (now: number) => {
      if (width === 0 || height === 0) {
        animId = requestAnimationFrame(render);
        return;
      }

      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height * 0.52;

      // Natural Earth projection spanning across the background behind the radio
      const mapScale = Math.min(width * 0.22, height * 0.44);
      const projection = geoNaturalEarth1()
        .scale(mapScale)
        .translate([centerX, centerY - 15]);

      const path = geoPath(projection, ctx);

      // Deep dark void background with gentle vignette
      const bgGrad = ctx.createRadialGradient(
        centerX,
        centerY,
        40,
        centerX,
        centerY,
        Math.max(width, height) * 0.75
      );
      bgGrad.addColorStop(0, '#0a0d18');
      bgGrad.addColorStop(0.45, '#060810');
      bgGrad.addColorStop(1, '#020306');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Coordinate Graticule (Lat/Long grid lines)
      ctx.beginPath();
      path(graticule);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.04)';
      ctx.lineWidth = 0.7;
      ctx.stroke();

      // World Continents (Dark charcoal landmasses with subtle borders)
      ctx.beginPath();
      path(worldGeo);
      ctx.fillStyle = '#0f1422';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 0.6;
      ctx.stroke();

      // Subtle red-orange blinking/beeping beacon ONLY on the active station's country/location
      const cur = activeStationRef.current;
      let lat = cur?.lat;
      let lng = cur?.lng;
      if ((lat === undefined || lng === undefined || (lat === 0 && lng === 0)) && cur?.country) {
        const cleaned = cleanCountryName(cur.country);
        const fallback = COUNTRY_COORDINATES[cleaned] || COUNTRY_COORDINATES['Default'];
        if (fallback) {
          lat = fallback[0];
          lng = fallback[1];
        }
      }

      if (lat !== undefined && lng !== undefined) {
        const pt = projection([lng, lat]);
        if (pt) {
          const [bx, by] = pt;
          const t = (now * 0.0012) % 1; // 1.2Hz subtle radar pulse
          const t2 = (now * 0.0012 + 0.5) % 1;

          // Subtle expanding red-orange ring 1
          const r1 = 4 + t * 24;
          const a1 = (1 - t) * 0.65;
          ctx.beginPath();
          ctx.arc(bx, by, r1, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 90, 31, ${a1.toFixed(3)})`;
          ctx.lineWidth = 1.4;
          ctx.stroke();

          // Subtle expanding red-orange ring 2
          const r2 = 4 + t2 * 24;
          const a2 = (1 - t2) * 0.5;
          ctx.beginPath();
          ctx.arc(bx, by, r2, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 120, 45, ${a2.toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.stroke();

          // Soft ambient red-orange halo around active country
          const halo = ctx.createRadialGradient(bx, by, 1, bx, by, 16);
          halo.addColorStop(0, 'rgba(255, 90, 31, 0.45)');
          halo.addColorStop(1, 'rgba(255, 90, 31, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(bx, by, 16, 0, Math.PI * 2);
          ctx.fill();

          // Blinking red-orange core dot
          const blink = 0.55 + 0.45 * Math.sin(now * 0.007);
          ctx.beginPath();
          ctx.arc(bx, by, 3.6, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 90, 31, ${blink.toFixed(3)})`;
          ctx.shadowColor = '#FF5A1F';
          ctx.shadowBlur = 10;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, [designIndex]);

  if (designIndex === 0) {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0 bg-black flex items-center justify-center"
      >
        {/* 4K Unsharp-Mask Clarity Convolution Filter for Local Earth Video */}
        <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
          <defs>
            <filter id="earth-4k-sharpen" colorInterpolationFilters="sRGB">
              <feConvolveMatrix
                order="3 3"
                kernelMatrix="0 -0.35 0 -0.35 2.4 -0.35 0 -0.35 0"
                preserveAlpha="true"
              />
            </filter>
          </defs>
        </svg>

        {/* Upscaled 4K Earth Video playing on loop, sized so the Earth touches left & right screen boundaries */}
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[180vw] max-w-none h-auto object-cover"
          style={{
            filter: 'url(#earth-4k-sharpen) contrast(1.06) saturate(1.1)',
          }}
        >
          <source src="/assets/aistudio/earth_4k.mp4" type="video/mp4" />
          <source src="/assets/aistudio/gemini_generated_video_2cf778d2_15a62ec3.mp4" type="video/mp4" />
        </video>

        {/* Subtle top and bottom edge vignette */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/65" />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0"
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block opacity-95 transition-opacity duration-500"
      />
    </div>
  );
}

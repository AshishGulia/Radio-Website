import { useEffect, useMemo, useRef, useState } from 'react';
import {
  geoDistance,
  geoGraticule10,
  geoOrthographic,
  geoPath,
} from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import countriesAtlas from 'world-atlas/countries-110m.json';
import { Crosshair, MapPin } from 'lucide-react';
import { COUNTRY_COORDINATES, type RadioStation } from '../data/stations';

interface StableGlobeMapProps {
  stations: RadioStation[];
  activeStation: RadioStation;
  isPlaying: boolean;
  onSelectStation: (station: RadioStation) => void;
  hoveredCoord?: [number, number] | null;
  selectedCountry?: string | null;
}

interface ProjectedMarker {
  station: RadioStation;
  x: number;
  y: number;
  visible: boolean;
}

export function StableGlobeMap({
  stations,
  activeStation,
  isPlaying,
  onSelectStation,
  hoveredCoord,
  selectedCountry,
}: StableGlobeMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const targetRotRef = useRef<[number, number]>([
    -activeStation.lng,
    -activeStation.lat * 0.75,
  ]);
  const currentRotRef = useRef<[number, number]>([
    -activeStation.lng,
    -activeStation.lat * 0.75,
  ]);
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef<{ x: number; y: number; rot: [number, number] }>({
    x: 0,
    y: 0,
    rot: [0, 0],
  });

  const [isCustomPan, setIsCustomPan] = useState(false);
  const [markers, setMarkers] = useState<ProjectedMarker[]>([]);
  const [globeSize, setGlobeSize] = useState(560);

  const worldGeo = useMemo(() => {
    const topo = countriesAtlas as unknown as Topology<{
      countries: GeometryCollection;
    }>;
    return feature(topo, topo.objects.countries);
  }, []);

  const graticule = useMemo(() => geoGraticule10(), []);

  // Smoothly focus the stable globe onto the newly selected FM station
  useEffect(() => {
    if (!selectedCountry) {
      targetRotRef.current = [-activeStation.lng, -activeStation.lat * 0.72];
      setIsCustomPan(false);
    }
  }, [activeStation.id, activeStation.lng, activeStation.lat, selectedCountry]);

  // Smoothly rotate globe and enlarge country map when a country is selected
  useEffect(() => {
    if (selectedCountry && COUNTRY_COORDINATES[selectedCountry]) {
      const [lat, lng] = COUNTRY_COORDINATES[selectedCountry];
      targetRotRef.current = [-lng, -lat * 0.72];
      setIsCustomPan(false);
    }
  }, [selectedCountry]);

  // Smoothly rotate globe to hovered country/station coord
  useEffect(() => {
    if (hoveredCoord) {
      targetRotRef.current = [-hoveredCoord[1], -hoveredCoord[0] * 0.72];
      setIsCustomPan(false);
    }
  }, [hoveredCoord]);

  // Measure container cleanly so globe stays crisp and unclipped at 2x size
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      const w = el.clientWidth;
      const next = Math.max(480, Math.min(680, w - 16));
      setGlobeSize(next);
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Render stable orthographic globe
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = globeSize * dpr;
    canvas.height = globeSize * dpr;

    let rafId = 0;
    let lastMarkerSig = '';

    const renderGlobe = () => {
      const [curLng, curLat] = currentRotRef.current;
      const [tgtLng, tgtLat] = targetRotRef.current;

      let dLng = tgtLng - curLng;
      while (dLng > 180) dLng -= 360;
      while (dLng < -180) dLng += 360;
      const dLat = tgtLat - curLat;

      const settled = Math.abs(dLng) < 0.04 && Math.abs(dLat) < 0.04;
      if (!isDraggingRef.current && !settled) {
        currentRotRef.current = [curLng + dLng * 0.11, curLat + dLat * 0.11];
      } else if (!isDraggingRef.current && settled) {
        currentRotRef.current = [tgtLng, tgtLat];
      }

      const [rotLng, rotLat] = currentRotRef.current;
      const baseRadius = globeSize * 0.455;
      // Enlarge country map (zoom in) when a country is selected
      const radius = selectedCountry ? baseRadius * 1.7 : baseRadius;
      const cx = globeSize / 2;
      const cy = globeSize / 2;

      const projection = geoOrthographic()
        .scale(radius)
        .translate([cx, cy])
        .rotate([rotLng, rotLat, 0])
        .clipAngle(90);

      const path = geoPath(projection, ctx);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, globeSize, globeSize);

      // Outer atmospheric rim
      const outerGlow = ctx.createRadialGradient(
        cx,
        cy,
        radius * 0.85,
        cx,
        cy,
        radius * 1.09
      );
      outerGlow.addColorStop(0, 'rgba(255, 90, 31, 0.06)');
      outerGlow.addColorStop(0.6, 'rgba(56, 189, 248, 0.07)');
      outerGlow.addColorStop(1, 'rgba(9, 10, 15, 0)');
      ctx.fillStyle = outerGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.09, 0, Math.PI * 2);
      ctx.fill();

      // Deep ocean sphere
      const oceanGrad = ctx.createRadialGradient(
        cx - radius * 0.3,
        cy - radius * 0.3,
        radius * 0.15,
        cx,
        cy,
        radius
      );
      oceanGrad.addColorStop(0, '#171C28');
      oceanGrad.addColorStop(1, '#0B0D14');
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = oceanGrad;
      ctx.fill();

      // Coordinate graticule
      ctx.beginPath();
      path(graticule);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 0.7;
      ctx.stroke();

      // World continents and country borders
      ctx.beginPath();
      path(worldGeo);
      ctx.fillStyle = '#22293A';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.13)';
      ctx.lineWidth = 0.65;
      ctx.stroke();

      // Crisp sphere horizon border
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Compute visible markers: when a country is selected, show its stations across different locations. Otherwise clean globe (no dots).
      const centerGeo: [number, number] = [-rotLng, -rotLat];
      const targetStations = selectedCountry
        ? stations.filter((s) => s.country.toLowerCase() === selectedCountry.toLowerCase())
        : stations.filter((s) => s.id === activeStation.id);

      const nextMarkers: ProjectedMarker[] = targetStations.map((st) => {
        const dist = geoDistance([st.lng, st.lat], centerGeo);
        const visible = dist < Math.PI / 2 - 0.05;
        const pt = projection([st.lng, st.lat]);
        return {
          station: st,
          x: pt ? pt[0] : -999,
          y: pt ? pt[1] : -999,
          visible: Boolean(visible && pt),
        };
      });

      const sig = nextMarkers
        .map(
          (m) =>
            `${m.station.id}:${m.visible ? 1 : 0}:${Math.round(m.x * 2)}:${Math.round(m.y * 2)}`
        )
        .join('|');
      if (sig !== lastMarkerSig) {
        lastMarkerSig = sig;
        setMarkers(nextMarkers);
      }

      if (!settled || isDraggingRef.current) {
        rafId = requestAnimationFrame(renderGlobe);
      }
    };

    rafId = requestAnimationFrame(renderGlobe);
    return () => cancelAnimationFrame(rafId);
  }, [globeSize, graticule, stations, worldGeo, activeStation.id, isCustomPan, selectedCountry]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    isDraggingRef.current = true;
    setIsCustomPan(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      rot: [...currentRotRef.current],
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const nextLng = dragStartRef.current.rot[0] + dx * 0.42;
    const nextLat = Math.max(
      -65,
      Math.min(65, dragStartRef.current.rot[1] - dy * 0.42)
    );
    currentRotRef.current = [nextLng, nextLat];
    targetRotRef.current = [nextLng, nextLat];

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const baseRadius = globeSize * 0.455;
    const radius = selectedCountry ? baseRadius * 1.7 : baseRadius;
    const cx = globeSize / 2;
    const cy = globeSize / 2;
    const projection = geoOrthographic()
      .scale(radius)
      .translate([cx, cy])
      .rotate([nextLng, nextLat, 0])
      .clipAngle(90);
    const path = geoPath(projection, ctx);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, globeSize, globeSize);

    const oceanGrad = ctx.createRadialGradient(
      cx - radius * 0.3,
      cy - radius * 0.3,
      radius * 0.15,
      cx,
      cy,
      radius
    );
    oceanGrad.addColorStop(0, '#171C28');
    oceanGrad.addColorStop(1, '#0B0D14');
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = oceanGrad;
    ctx.fill();

    ctx.beginPath();
    path(graticule);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 0.7;
    ctx.stroke();

    ctx.beginPath();
    path(worldGeo);
    ctx.fillStyle = '#22293A';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.13)';
    ctx.lineWidth = 0.65;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    const centerGeo: [number, number] = [-nextLng, -nextLat];
    const targetStations = selectedCountry
      ? stations.filter((s) => s.country.toLowerCase() === selectedCountry.toLowerCase())
      : stations.filter((s) => s.id === activeStation.id);

    setMarkers(
      targetStations.map((st) => {
        const dist = geoDistance([st.lng, st.lat], centerGeo);
        const visible = dist < Math.PI / 2 - 0.05;
        const pt = projection([st.lng, st.lat]);
        return {
          station: st,
          x: pt ? pt[0] : -999,
          y: pt ? pt[1] : -999,
          visible: Boolean(visible && pt),
        };
      })
    );
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const handleRecenter = () => {
    targetRotRef.current = [-activeStation.lng, -activeStation.lat * 0.72];
    setIsCustomPan(false);
  };

  return (
    <div
      id="globe"
      className="flex flex-col items-center justify-center w-full"
    >
      {/* Header row */}
      <div className="flex items-center justify-between gap-3 w-full max-w-xl mb-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            {selectedCountry ? `${selectedCountry} Transmitter Map` : 'Live Transmitter Globe'}
          </h2>
          <p className="text-xs text-slate-400">
            {selectedCountry ? 'Enlarged country view with daily updated channels' : 'Drag to rotate · Click any pin to tune'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleRecenter}
          title="Center globe on active FM station"
          className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#0a0a0a] px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-white/25 hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
        >
          <Crosshair className="h-3.5 w-3.5 text-[#FF5A1F]" />
          <span>Center FM</span>
        </button>
      </div>

      {/* Stable Globe Viewport */}
      <div
        ref={containerRef}
        className="relative flex items-center justify-center my-2 select-none w-full"
      >
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{ width: globeSize, height: globeSize }}
          className="relative cursor-grab active:cursor-grabbing touch-none"
          aria-label={`Interactive world globe centered on ${activeStation.city}, ${activeStation.country}`}
        >
          <canvas
            ref={canvasRef}
            style={{ width: globeSize, height: globeSize }}
            className="block"
          />

          {/* Markers / Channel Locations for Selected Country or Active Station */}
          {markers.map(({ station, x, y, visible }) => {
            if (!visible) return null;
            const isActive = station.id === activeStation.id;

            if (isActive) {
              return (
                <div
                  key={station.id}
                  style={{ left: x, top: y }}
                  className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2"
                >
                  <span
                    aria-hidden="true"
                    className="fm-beacon-ring absolute -left-3.5 -top-3.5 h-7 w-7 rounded-full border border-[#FF5A1F]"
                  />
                  <span
                    aria-hidden="true"
                    className="fm-beacon-ring-delayed absolute -left-3.5 -top-3.5 h-7 w-7 rounded-full border border-[#FF5A1F]/70"
                  />
                  <span
                    aria-hidden="true"
                    className="fm-beacon-core absolute -left-1.5 -top-1.5 h-3.5 w-3.5 rounded-full bg-[#FF5A1F] ring-2 ring-black shadow-[0_0_14px_rgba(255,90,31,0.95)]"
                  />
                  <div className="absolute left-3.5 -top-3.5 whitespace-nowrap rounded-md border border-[#FF5A1F]/40 bg-black/92 px-2 py-0.5 text-[11px] font-medium text-slate-100 shadow-lg">
                    <span>{station.city}</span>
                    <span className="mx-1 text-slate-500">·</span>
                    <span className="font-mono text-[#FF5A1F] tabular-nums">
                      {station.frequency}
                    </span>
                  </div>
                </div>
              );
            }

            return (
              <button
                key={station.id}
                type="button"
                onClick={() => onSelectStation(station)}
                style={{ left: x, top: y }}
                title={`Tune ${station.name} (${station.frequency})`}
                aria-label={`Tune to ${station.name} in ${station.city}, ${station.frequency}`}
                className="group absolute z-10 -translate-x-1/2 -translate-y-1/2 p-2 cursor-pointer focus-visible:outline-none"
              >
                <span className="block h-2.5 w-2.5 rounded-full bg-[#FF5A1F]/80 ring-2 ring-black shadow-[0_0_10px_rgba(255,90,31,0.8)] transition-transform duration-150 group-hover:scale-150 group-hover:bg-white" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom coordinate lock bar */}
      <div className="flex items-center justify-between gap-2 w-full max-w-xl border-t border-white/10 pt-3 text-xs mt-3">
        <div className="flex items-center gap-1.5 text-slate-300 min-w-0">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#FF5A1F]" />
          <span className="truncate font-medium">
            {selectedCountry ? `${selectedCountry} Channels & Relays` : `${activeStation.city}, ${activeStation.country}`}
          </span>
        </div>
        <span className="font-mono text-[11px] text-slate-400 tabular-nums whitespace-nowrap shrink-0">
          {activeStation.coordLabel}
        </span>
      </div>

      {/* Screen-reader live region */}
      <span className="sr-only" aria-live="polite">
        {isPlaying ? 'Playing' : 'Paused'} {activeStation.name} from{' '}
        {activeStation.city} at {activeStation.frequency}
      </span>
    </div>
  );
}

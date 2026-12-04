import { useEffect, useMemo, useRef, useState } from 'react';
import {
  geoContains,
  geoDistance,
  geoGraticule10,
  geoOrthographic,
  geoPath,
} from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import countriesAtlas from 'world-atlas/countries-110m.json';
import { Crosshair, MapPin } from 'lucide-react';
import { COUNTRY_COORDINATES, cleanCountryName, type RadioStation } from '../data/stations';

interface StableGlobeMapProps {
  stations: RadioStation[];
  activeStation: RadioStation;
  isPlaying: boolean;
  onSelectStation: (station: RadioStation) => void;
  hoveredCoord?: [number, number] | null;
  selectedCountry?: string | null;
  onSelectCountry?: (country: string | null) => void;
}

interface ProjectedMarker {
  station: RadioStation;
  x: number;
  y: number;
  visible: boolean;
}

const COUNTRY_ISO_MAP: Record<string, string> = {
  '392': 'Japan',
  '826': 'United Kingdom',
  '840': 'United States',
  '276': 'Germany',
  '250': 'France',
  '076': 'Brazil',
  '356': 'India',
  '124': 'Canada',
  '036': 'Australia',
  '380': 'Italy',
  '724': 'Spain',
  '643': 'Russia',
  '156': 'China',
  '484': 'Mexico',
  '032': 'Argentina',
  '710': 'South Africa',
  '818': 'Egypt',
  '566': 'Nigeria',
  '404': 'Kenya',
  '288': 'Ghana',
  '231': 'Ethiopia',
  '504': 'Morocco',
  '012': 'Algeria',
  '834': 'Tanzania',
  '800': 'Uganda',
  '729': 'Sudan',
  '024': 'Angola',
  '120': 'Cameroon',
  '450': 'Madagascar',
  '384': 'Ivory Coast',
  '716': 'Zimbabwe',
  '686': 'Senegal',
  '788': 'Tunisia',
  '894': 'Zambia',
  '706': 'Somalia',
  '508': 'Mozambique',
  '466': 'Mali',
  '854': 'Burkina Faso',
  '562': 'Niger',
  '454': 'Malawi',
  '148': 'Chad',
  '434': 'Libya',
  '646': 'Rwanda',
  '108': 'Burundi',
  '204': 'Benin',
  '768': 'Togo',
  '694': 'Sierra Leone',
  '430': 'Liberia',
  '478': 'Mauritania',
  '178': 'Congo',
  '180': 'Democratic Republic of the Congo',
  '516': 'Namibia',
  '072': 'Botswana',
  '266': 'Gabon',
  '324': 'Guinea',
  '426': 'Lesotho',
  '748': 'Eswatini',
  '262': 'Djibouti',
  '232': 'Eritrea',
  '226': 'Equatorial Guinea',
  '624': 'Guinea-Bissau',
  '480': 'Mauritius',
  '174': 'Comoros',
  '132': 'Cape Verde',
  '690': 'Seychelles',
  '678': 'Sao Tome and Principe',
  '364': 'Iran',
  '792': 'Turkey',
  '410': 'South Korea',
  '360': 'Indonesia',
  '764': 'Thailand',
  '704': 'Vietnam',
  '170': 'Colombia',
  '152': 'Chile',
  '528': 'Netherlands',
  '756': 'Switzerland',
  '752': 'Sweden',
  '616': 'Poland',
  '804': 'Ukraine',
  '554': 'New Zealand',
  '300': 'Greece',
  '620': 'Portugal',
  '372': 'Ireland',
  '578': 'Norway',
  '208': 'Denmark',
  '246': 'Finland',
  '040': 'Austria',
  '056': 'Belgium',
  '203': 'Czech Republic',
  '348': 'Hungary',
  '642': 'Romania',
  '376': 'Israel',
  '682': 'Saudi Arabia',
  '784': 'United Arab Emirates',
  '586': 'Pakistan',
  '050': 'Bangladesh',
  '608': 'Philippines',
  '458': 'Malaysia',
  '702': 'Singapore',
};

interface OrbitingSatellite {
  id: string;
  name: string;
  orbitRadius: number;
  speed: number;
  inclination: number;
  phase: number;
}

export function StableGlobeMap({
  stations,
  activeStation,
  isPlaying,
  onSelectStation,
  hoveredCoord,
  selectedCountry,
  onSelectCountry,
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

  const [markers, setMarkers] = useState<ProjectedMarker[]>([]);
  const [globeSize, setGlobeSize] = useState(560);
  const [hoveredCountryName, setHoveredCountryName] = useState<string | null>(null);
  const [hoveredSatelliteName, setHoveredSatelliteName] = useState<string | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);

  const satellitesRef = useRef<OrbitingSatellite[]>([
    { id: 'sat-1', name: 'Nerve-Sat Alpha', orbitRadius: 1.32, speed: 0.012, inclination: 0.4, phase: 0 },
    { id: 'sat-2', name: 'Global Relay 1', orbitRadius: 1.48, speed: -0.009, inclination: -0.5, phase: 2.1 },
    { id: 'sat-3', name: 'Orbital FM-OS1', orbitRadius: 1.25, speed: 0.016, inclination: 0.8, phase: 4.2 },
  ]);

  const worldGeo = useMemo(() => {
    const topo = countriesAtlas as unknown as Topology<{
      countries: GeometryCollection;
    }>;
    return feature(topo, topo.objects.countries);
  }, []);

  const graticule = useMemo(() => geoGraticule10(), []);

  useEffect(() => {
    if (!selectedCountry) {
      targetRotRef.current = [-activeStation.lng, -activeStation.lat * 0.72];
    }
  }, [activeStation.id, activeStation.lng, activeStation.lat, selectedCountry]);

  useEffect(() => {
    if (hoveredCoord) {
      targetRotRef.current = [-hoveredCoord[1], -hoveredCoord[0] * 0.72];
    }
  }, [hoveredCoord]);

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

  // Precise cursor-tip hit-testing across angular surfaces and country polygons
  const getCountryAtPoint = (mx: number, my: number, projection: any): string | null => {
    const inverted = projection.invert ? projection.invert([mx, my]) : null;
    if (!inverted) return null;
    const [lng, lat] = inverted;
    if (isNaN(lng) || isNaN(lat)) return null;

    // 1. Precise geoContains test across all country polygon features
    const features = (worldGeo as any).features || [];
    for (const feat of features) {
      try {
        if (geoContains(feat, [lng, lat])) {
          const idStr = String(feat.id || '').padStart(3, '0');
          const cName = COUNTRY_ISO_MAP[idStr];
          if (cName) {
            return cleanCountryName(cName);
          }
        }
      } catch {}
    }

    // 2. Fallback proximity check for angular borders or small island regions
    let closest: string | null = null;
    let minDist = 45;
    Object.entries(COUNTRY_COORDINATES).forEach(([cName, coord]) => {
      if (cName === 'Default') return;
      const pt = projection([coord[1], coord[0]]);
      if (pt) {
        const d = Math.hypot(mx - pt[0], my - pt[1]);
        if (d < minDist) {
          minDist = d;
          closest = cName;
        }
      }
    });
    return closest;
  };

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

      if (!isDraggingRef.current && !hoveredCountryName) {
        targetRotRef.current[0] += 0.08;
      }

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
      const baseRadius = globeSize * 0.44;
      const radius = baseRadius;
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

      const outerGlow = ctx.createRadialGradient(
        cx,
        cy,
        radius * 0.85,
        cx,
        cy,
        radius * 1.15
      );
      outerGlow.addColorStop(0, 'rgba(56, 189, 248, 0.08)');
      outerGlow.addColorStop(0.5, 'rgba(255, 90, 31, 0.04)');
      outerGlow.addColorStop(1, 'rgba(3, 4, 8, 0)');
      ctx.fillStyle = outerGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.15, 0, Math.PI * 2);
      ctx.fill();

      const oceanGrad = ctx.createRadialGradient(
        cx - radius * 0.3,
        cy - radius * 0.3,
        radius * 0.15,
        cx,
        cy,
        radius
      );
      oceanGrad.addColorStop(0, '#0f172a');
      oceanGrad.addColorStop(1, '#030408');
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = oceanGrad;
      ctx.fill();

      ctx.beginPath();
      path(graticule);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.05)';
      ctx.lineWidth = 0.6;
      ctx.stroke();

      const features = (worldGeo as any).features || [];
      features.forEach((feat: any) => {
        const idStr = String(feat.id || '').padStart(3, '0');
        const cName = COUNTRY_ISO_MAP[idStr];
        const cleanedCName = cName ? cleanCountryName(cName) : '';
        const isLiveCountry = cleanedCName && activeStation.country && cleanedCName.toLowerCase() === cleanCountryName(activeStation.country).toLowerCase();
        const isSelectedCountry = selectedCountry && cleanedCName && cleanedCName.toLowerCase() === cleanCountryName(selectedCountry).toLowerCase();
        const isHoveredCountry = hoveredCountryName && cleanedCName && cleanedCName.toLowerCase() === cleanCountryName(hoveredCountryName).toLowerCase();

        ctx.beginPath();
        path(feat);
        if (isLiveCountry || isSelectedCountry) {
          ctx.fillStyle = 'rgba(56, 189, 248, 0.3)'; // sky blue 70% transparent
          ctx.fill();
        } else if (isHoveredCountry) {
          ctx.fillStyle = 'rgba(34, 211, 238, 0.35)';
          ctx.fill();
        } else {
          ctx.fillStyle = '#111827';
          ctx.fill();
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      });

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      satellitesRef.current.forEach((sat) => {
        sat.phase += sat.speed * 0.03;
        const satDist = radius * sat.orbitRadius;
        const satAngle = sat.phase;
        const sx = cx + Math.cos(satAngle) * satDist;
        const sy = cy + Math.sin(satAngle) * (satDist * 0.35) * Math.cos(sat.inclination);

        ctx.beginPath();
        ctx.arc(sx, sy, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#FBBF24';
        ctx.shadowColor = '#FBBF24';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.beginPath();
        ctx.rect(sx - 4, sy - 1, 8, 2);
        ctx.fillStyle = '#38BDF8';
        ctx.fill();
      });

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

      rafId = requestAnimationFrame(renderGlobe);
    };

    rafId = requestAnimationFrame(renderGlobe);
    return () => cancelAnimationFrame(rafId);
  }, [globeSize, graticule, stations, worldGeo, activeStation.id, selectedCountry, activeStation.country, hoveredCountryName]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    isDraggingRef.current = true;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      rot: [...currentRotRef.current],
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    if (isDraggingRef.current) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      const nextLng = dragStartRef.current.rot[0] + dx * 0.42;
      const nextLat = Math.max(
        -65,
        Math.min(65, dragStartRef.current.rot[1] - dy * 0.42)
      );
      currentRotRef.current = [nextLng, nextLat];
      targetRotRef.current = [nextLng, nextLat];
      return;
    }

    const cx = globeSize / 2;
    const cy = globeSize / 2;
    const baseRadius = globeSize * 0.44;
    const radius = baseRadius;
    const [rotLng, rotLat] = currentRotRef.current;
    const projection = geoOrthographic()
      .scale(radius)
      .translate([cx, cy])
      .rotate([rotLng, rotLat, 0])
      .clipAngle(90);

    let foundSat: string | null = null;
    satellitesRef.current.forEach((sat) => {
      const satDist = radius * sat.orbitRadius;
      const sx = cx + Math.cos(sat.phase) * satDist;
      const sy = cy + Math.sin(sat.phase) * (satDist * 0.35) * Math.cos(sat.inclination);
      if (Math.hypot(mx - sx, my - sy) < 18) {
        foundSat = sat.name;
      }
    });

    if (foundSat) {
      setHoveredSatelliteName(foundSat);
      setTooltipPos({ x: mx, y: my });
      return;
    } else {
      setHoveredSatelliteName(null);
    }

    const countryAtCursor = getCountryAtPoint(mx, my, projection);
    if (countryAtCursor) {
      setHoveredCountryName(countryAtCursor);
      setTooltipPos({ x: mx, y: my });
    } else {
      setHoveredCountryName(null);
      setTooltipPos(null);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = false;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    const cx = globeSize / 2;
    const cy = globeSize / 2;
    const baseRadius = globeSize * 0.44;
    const radius = baseRadius;
    const [rotLng, rotLat] = currentRotRef.current;
    const projection = geoOrthographic()
      .scale(radius)
      .translate([cx, cy])
      .rotate([rotLng, rotLat, 0])
      .clipAngle(90);

    const clickedCountry = getCountryAtPoint(mx, my, projection);
    if (clickedCountry && onSelectCountry) {
      onSelectCountry(clickedCountry);
    }
  };

  const handleRecenter = () => {
    targetRotRef.current = [-activeStation.lng, -activeStation.lat * 0.72];
  };

  return (
    <div id="globe" className="flex flex-col items-center justify-center w-full">
      <div className="flex items-center justify-between gap-3 w-full max-w-xl mb-4">
        <div>
          <h2 className="text-sm font-bold text-[#1f2428] dark:text-slate-100">
            {selectedCountry ? `${selectedCountry} Transmitter Map` : 'Live Transmitter Globe'}
          </h2>
          <p className="text-xs text-[#374151] dark:text-slate-400">
            {selectedCountry ? 'Enlarged country view with daily updated channels' : 'Drag to rotate · Click any country to browse genres'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleRecenter}
          title="Center globe on active FM station"
          className="inline-flex items-center gap-1.5 rounded-xl border border-stone-900/15 dark:border-white/10 bg-[#f5efe6]/90 hover:bg-[#ebe1d3] dark:bg-[#0a0a0a] px-3 py-1.5 text-xs font-semibold text-[#1f2428] dark:text-slate-200 hover:border-stone-900/30 dark:hover:border-white/25 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
        >
          <Crosshair className="h-3.5 w-3.5 text-[#FF5A1F]" />
          <span>Center FM</span>
        </button>
      </div>

      <div ref={containerRef} className="relative flex items-center justify-center my-2 select-none w-full cursor-default">
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          style={{ width: globeSize, height: globeSize }}
          className="relative cursor-default touch-none"
          aria-label={`Interactive world globe centered on ${activeStation.city}, ${activeStation.country}`}
        >
          <canvas ref={canvasRef} style={{ width: globeSize, height: globeSize }} className="block cursor-default" />

          {/* Active Station Tag (Hidden when a country is selected) */}
          {(() => {
            if (selectedCountry) return null; // Remove country and city tag on selection of country
            const coord = COUNTRY_COORDINATES[activeStation.country] || COUNTRY_COORDINATES['Default'];
            const targetCoord = [coord[1], coord[0]]; // [lng, lat]

            const [rotLng, rotLat] = currentRotRef.current;
            const baseRadius = globeSize * 0.44;
            const radius = baseRadius;
            const cx = globeSize / 2;
            const cy = globeSize / 2;
            const projection = geoOrthographic()
              .scale(radius)
              .translate([cx, cy])
              .rotate([rotLng, rotLat, 0])
              .clipAngle(90);

            const centerGeo: [number, number] = [-rotLng, -rotLat];
            const dist = geoDistance(targetCoord as [number, number], centerGeo);
            if (dist >= Math.PI / 2) return null;

            const pt = projection(targetCoord as [number, number]);
            if (!pt) return null;

            const [x, y] = pt;

            return (
              <div
                style={{ left: x, top: y }}
                className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2"
              >
                <span aria-hidden="true" className="fm-beacon-ring absolute -left-3.5 -top-3.5 h-7 w-7 rounded-full border border-[#FF5A1F]" />
                <span aria-hidden="true" className="fm-beacon-core absolute -left-1.5 -top-1.5 h-3.5 w-3.5 rounded-full bg-[#FF5A1F] ring-2 ring-black shadow-[0_0_14px_rgba(255,90,31,0.95)]" />
                <div className="absolute left-3.5 -top-3.5 whitespace-nowrap rounded-md border border-[#FF5A1F]/40 bg-black/92 px-2 py-0.5 text-[11px] font-medium text-slate-100 shadow-lg">
                  <span>{activeStation.city}</span>
                  <span className="mx-1 text-slate-500">·</span>
                  <span className="font-mono text-[#FF5A1F] tabular-nums">
                    {activeStation.frequency}
                  </span>
                </div>
              </div>
            );
          })()}

          {(hoveredCountryName || hoveredSatelliteName) && tooltipPos && (
            <div
              style={{ left: tooltipPos.x + 12, top: tooltipPos.y - 24 }}
              className="absolute z-30 pointer-events-none rounded-lg border border-[#FF5A1F]/40 bg-black/90 backdrop-blur-md px-2.5 py-1 text-xs font-semibold text-white shadow-xl whitespace-nowrap cursor-default"
            >
              {hoveredSatelliteName || hoveredCountryName}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 w-full max-w-xl border-t border-stone-900/15 dark:border-white/10 pt-3 text-xs mt-3">
        <div className="flex items-center gap-1.5 text-[#1f2428] dark:text-slate-300 min-w-0">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#FF5A1F]" />
          <span className="truncate font-semibold">
            {selectedCountry ? `${selectedCountry} Channels & Relays` : `${activeStation.city}, ${activeStation.country}`}
          </span>
        </div>
        <span className="font-mono text-[11px] text-[#374151] dark:text-slate-400 tabular-nums whitespace-nowrap shrink-0">
          {activeStation.coordLabel}
        </span>
      </div>
    </div>
  );
}

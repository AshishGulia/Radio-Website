import { useEffect, useRef } from 'react';
import type { RadioStation } from '../data/stations';

interface RotatingSpaceEarthBackdropProps {
  activeStation: RadioStation;
  isPlaying: boolean;
}

// Global radio emitter coordinates across Earth
const GLOBAL_WAVE_SOURCES = [
  { name: 'Tokyo', lat: 35.68, lng: 139.69, color: '#FF5A1F' },
  { name: 'London', lat: 51.5, lng: -0.12, color: '#38BDF8' },
  { name: 'New York', lat: 40.71, lng: -74.0, color: '#A78BFA' },
  { name: 'Rio de Janeiro', lat: -22.9, lng: -43.17, color: '#34D399' },
  { name: 'Mumbai', lat: 19.07, lng: 72.87, color: '#FBBF24' },
  { name: 'Paris', lat: 48.85, lng: 2.35, color: '#F472B6' },
  { name: 'Nairobi', lat: -1.29, lng: 36.82, color: '#34D399' },
  { name: 'Sydney', lat: -33.86, lng: 151.2, color: '#38BDF8' },
  { name: 'Cairo', lat: 30.04, lng: 31.23, color: '#F97316' },
  { name: 'Berlin', lat: 52.52, lng: 13.4, color: '#818CF8' },
];

const COUNTRY_COORDS: Record<string, { lat: number; lng: number }> = {
  Japan: { lat: 35.68, lng: 139.69 },
  'United Kingdom': { lat: 51.5, lng: -0.12 },
  'Great Britain': { lat: 51.5, lng: -0.12 },
  'United States': { lat: 40.71, lng: -74.0 },
  USA: { lat: 40.71, lng: -74.0 },
  Germany: { lat: 52.52, lng: 13.4 },
  Brazil: { lat: -22.9, lng: -43.17 },
  India: { lat: 19.07, lng: 72.87 },
  France: { lat: 48.85, lng: 2.35 },
  'South Korea': { lat: 37.56, lng: 126.97 },
  Canada: { lat: 45.42, lng: -75.69 },
  Australia: { lat: -33.86, lng: 151.2 },
  Italy: { lat: 41.9, lng: 12.49 },
  Spain: { lat: 40.42, lng: -3.7 },
  Kenya: { lat: -1.29, lng: 36.82 },
  Argentina: { lat: -34.6, lng: -58.38 },
  Mexico: { lat: 19.43, lng: -99.13 },
  'South Africa': { lat: -33.92, lng: 18.42 },
};

interface WaveParticle {
  x: number;
  y: number;
  baseY: number;
  freq: number;
  speed: number;
  amplitude: number;
  phase: number;
  color: string;
  size: number;
  alpha: number;
}

interface EruptingWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

interface SignalBeam {
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  progress: number;
  speed: number;
  color: string;
  size: number;
}

export function RotatingSpaceEarthBackdrop({
  activeStation,
  isPlaying,
}: RotatingSpaceEarthBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;
  const activeStationRef = useRef(activeStation);
  activeStationRef.current = activeStation;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Preload real Earth image seen from space
    const earthImg = new Image();
    earthImg.src = '/src/assets/images/earth_from_space_dark_realistic_1795888797223.jpg';
    let earthImgLoaded = false;
    earthImg.onload = () => {
      earthImgLoaded = true;
    };

    const updateDimensions = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = Math.max(560, parent.clientHeight);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    updateDimensions();
    const ro = new ResizeObserver(updateDimensions);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    // Initialize Magical Wave Dots of Multiple Colours
    const magicalDots: WaveParticle[] = [];
    const waveColors = [
      '#38BDF8', // Cyan
      '#818CF8', // Indigo
      '#C084FC', // Purple
      '#F472B6', // Pink
      '#34D399', // Emerald
      '#FBBF24', // Amber
      '#60A5FA', // Sky
    ];

    const waveRibbons = 6;
    const dotsPerRibbon = 22;

    for (let r = 0; r < waveRibbons; r++) {
      const ribbonBaseY = 80 + r * 80;
      for (let i = 0; i < dotsPerRibbon; i++) {
        magicalDots.push({
          x: (i / dotsPerRibbon) * 1400,
          y: ribbonBaseY,
          baseY: ribbonBaseY,
          freq: 0.003 + (r % 3) * 0.0015,
          speed: 0.8 + Math.random() * 0.8,
          amplitude: 18 + (r % 4) * 8,
          phase: (i * 0.25) + r * 1.2,
          color: waveColors[(r + i) % waveColors.length],
          size: 1.2 + Math.random() * 1.8,
          alpha: 0.35 + Math.random() * 0.45,
        });
      }
    }

    // Static distant star dots in deep space
    const stars: Array<{ x: number; y: number; size: number; alpha: number }> = [];
    for (let s = 0; s < 90; s++) {
      stars.push({
        x: Math.random() * 1400,
        y: Math.random() * 900,
        size: 0.6 + Math.random() * 1.2,
        alpha: 0.2 + Math.random() * 0.6,
      });
    }

    const eruptingWaves: EruptingWave[] = [];
    const signalBeams: SignalBeam[] = [];

    let waveSourceIndex = 0;
    let lastSourceChange = performance.now();
    let lastWaveSpawn = performance.now();
    let lastBlinkTime = performance.now();
    let lastTime = performance.now();

    const render = (now: number) => {
      const dt = Math.min((now - lastTime) * 0.001, 0.1);
      lastTime = now;

      if (width === 0 || height === 0) {
        animId = requestAnimationFrame(render);
        return;
      }

      ctx.clearRect(0, 0, width, height);

      const playing = isPlayingRef.current;
      const curStation = activeStationRef.current;

      // 1. Pure Pitch Black Background
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      // 2. Distant Deep Space Stars
      ctx.fillStyle = '#FFFFFF';
      stars.forEach((st) => {
        ctx.globalAlpha = st.alpha;
        ctx.fillRect(st.x % width, st.y % height, st.size, st.size);
      });
      ctx.globalAlpha = 1.0;

      // 3. Magical Background Dots in Wave Form of Multiple Colours
      magicalDots.forEach((p, idx) => {
        p.phase += dt * p.speed * 0.9;
        // Undulating wave form across the canvas
        p.x = (p.x + dt * 18) % (width + 60);
        const waveOffset = Math.sin(p.x * p.freq + p.phase) * p.amplitude;
        const secondHarmonic = Math.cos(p.x * 0.006 - p.phase * 0.6) * (p.amplitude * 0.4);
        p.y = p.baseY + waveOffset + secondHarmonic;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha * (playing ? 0.9 : 0.45);
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;
        ctx.fill();

        // Subtle shimmering wave links between adjacent dots in ribbon
        if (idx < magicalDots.length - 1) {
          const nextP = magicalDots[idx + 1];
          const dist = Math.hypot(p.x - nextP.x, p.y - nextP.y);
          if (dist < 70) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(nextP.x, nextP.y);
            ctx.strokeStyle = p.color;
            ctx.globalAlpha = (1 - dist / 70) * 0.14;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      });
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1.0;

      // 4. Real Earth Globe Map Steady behind radio, spanning widely across the background
      const earthRotation = 0; // Steady, calm globe map
      const earthRadius = Math.max(340, Math.min(width * 0.54, 580));
      const earthCenterX = width / 2;
      const earthCenterY = height * 0.44; // centered behind the radio, arching widely across background

      // Atmospheric blue glowing rim around Earth
      const atmosphereGrad = ctx.createRadialGradient(
        earthCenterX,
        earthCenterY,
        earthRadius * 0.88,
        earthCenterX,
        earthCenterY,
        earthRadius * 1.28
      );
      atmosphereGrad.addColorStop(0, 'rgba(56, 189, 248, 0.4)');
      atmosphereGrad.addColorStop(0.4, 'rgba(30, 58, 138, 0.2)');
      atmosphereGrad.addColorStop(0.8, 'rgba(15, 23, 42, 0.05)');
      atmosphereGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = atmosphereGrad;
      ctx.beginPath();
      ctx.arc(earthCenterX, earthCenterY, earthRadius * 1.28, 0, Math.PI * 2);
      ctx.fill();

      // Earth Globe Clipping Mask
      ctx.save();
      ctx.beginPath();
      ctx.arc(earthCenterX, earthCenterY, earthRadius, 0, Math.PI * 2);
      ctx.clip();

      if (earthImgLoaded && earthImg.width > 0) {
        // Draw real Earth picture steady and majestic behind the radio
        ctx.save();
        ctx.translate(earthCenterX, earthCenterY);
        // Cover sphere fully
        const imgSize = earthRadius * 2.45;
        ctx.drawImage(earthImg, -imgSize / 2, -imgSize / 2, imgSize, imgSize);
        ctx.restore();
      } else {
        // High-fidelity fallback deep blue space sphere
        const fallbackGrad = ctx.createRadialGradient(
          earthCenterX - earthRadius * 0.3,
          earthCenterY - earthRadius * 0.3,
          earthRadius * 0.15,
          earthCenterX,
          earthCenterY,
          earthRadius
        );
        fallbackGrad.addColorStop(0, '#1E3A8A');
        fallbackGrad.addColorStop(0.6, '#0F172A');
        fallbackGrad.addColorStop(1, '#020617');
        ctx.fillStyle = fallbackGrad;
        ctx.fillRect(
          earthCenterX - earthRadius,
          earthCenterY - earthRadius,
          earthRadius * 2,
          earthRadius * 2
        );
      }

      // Realistic 3D Spherical Edge Shadow & Terminator Shading
      const sphereShading = ctx.createRadialGradient(
        earthCenterX - earthRadius * 0.35,
        earthCenterY - earthRadius * 0.35,
        earthRadius * 0.1,
        earthCenterX,
        earthCenterY,
        earthRadius
      );
      sphereShading.addColorStop(0, 'rgba(255, 255, 255, 0.05)');
      sphereShading.addColorStop(0.55, 'rgba(0, 0, 0, 0)');
      sphereShading.addColorStop(0.9, 'rgba(0, 0, 0, 0.55)');
      sphereShading.addColorStop(1, 'rgba(0, 0, 0, 0.85)');
      ctx.fillStyle = sphereShading;
      ctx.beginPath();
      ctx.arc(earthCenterX, earthCenterY, earthRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore(); // end earth clip

      // Crisp atmospheric rim line
      ctx.beginPath();
      ctx.arc(earthCenterX, earthCenterY, earthRadius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // 5. Keep Changing the Source of Waves on Earth
      if (now - lastSourceChange > 3500) {
        lastSourceChange = now;
        waveSourceIndex = (waveSourceIndex + 1) % GLOBAL_WAVE_SOURCES.length;
      }

      const activeSource = GLOBAL_WAVE_SOURCES[waveSourceIndex];
      // Map wave source coordinates to current rotating Earth position
      const srcLat = (activeSource.lat * Math.PI) / 180;
      const srcLng = (activeSource.lng * Math.PI) / 180 + earthRotation;
      const srcX = earthCenterX + earthRadius * 0.85 * Math.cos(srcLat) * Math.sin(srcLng);
      const srcY = earthCenterY - earthRadius * 0.85 * Math.sin(srcLat);
      const srcZ = Math.cos(srcLat) * Math.cos(srcLng);

      // Periodically spawn erupting waves from the changing source
      if (now - lastWaveSpawn > 800) {
        lastWaveSpawn = now;
        if (srcZ > -0.2) {
          eruptingWaves.push({
            x: srcX,
            y: srcY,
            radius: 3,
            maxRadius: 40 + Math.random() * 30,
            alpha: 0.85,
            color: activeSource.color,
          });
        }
      }

      // 6. Mild Red-Orange Blink ONLY once every 2 seconds, strictly from the country being played
      const countryKey = curStation.country;
      const playedCoord = COUNTRY_COORDS[countryKey] || COUNTRY_COORDS['Japan'];
      const pLat = (playedCoord.lat * Math.PI) / 180;
      const pLng = (playedCoord.lng * Math.PI) / 180 + earthRotation;
      const playedX = earthCenterX + earthRadius * 0.85 * Math.cos(pLat) * Math.sin(pLng);
      const playedY = earthCenterY - earthRadius * 0.85 * Math.sin(pLat);
      const playedZ = Math.cos(pLat) * Math.cos(pLng);

      // Exactly once in 2 seconds (2000ms cycle), mild popup lasting ~400ms
      const timeSinceBlink = (now - lastBlinkTime) % 2000;
      const isBlinkingNow = timeSinceBlink < 400;

      if (playing && isBlinkingNow && playedZ > -0.3) {
        // Smooth sine fade for mild pop (peak alpha ~0.55)
        const blinkProgress = timeSinceBlink / 400;
        const mildAlpha = Math.sin(blinkProgress * Math.PI) * 0.52;

        ctx.beginPath();
        ctx.arc(playedX, playedY, 11, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 90, 31, ${mildAlpha})`;
        ctx.shadowColor = '#FF5A1F';
        ctx.shadowBlur = 12;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(playedX, playedY, 4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 140, 50, ${mildAlpha * 1.2})`;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // 7. Render Erupting Waves Radiating from the Changing Source
      for (let i = eruptingWaves.length - 1; i >= 0; i--) {
        const w = eruptingWaves[i];
        w.radius += dt * 35;
        w.alpha -= dt * 0.65;

        if (w.alpha <= 0 || w.radius >= w.maxRadius) {
          eruptingWaves.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
        ctx.strokeStyle = w.color;
        ctx.globalAlpha = Math.max(0, w.alpha);
        ctx.lineWidth = 1.3;
        ctx.stroke();

        // Secondary ripple
        if (w.radius > 8) {
          ctx.beginPath();
          ctx.arc(w.x, w.y, w.radius * 0.6, 0, Math.PI * 2);
          ctx.strokeStyle = w.color;
          ctx.globalAlpha = Math.max(0, w.alpha * 0.4);
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1.0;

      // 8. Rotating Earth Sending Signals to Radio (bottom center antenna / receiver)
      const radioX = width / 2;
      const radioY = height * 0.76;

      // Spawn signal beams from the Earth down to the radio
      if (playing && Math.random() < 0.28 && signalBeams.length < 6) {
        // Beam originates from the active playing country (or the wave source)
        const originX = playedZ > -0.2 ? playedX : earthCenterX;
        const originY = playedZ > -0.2 ? playedY : earthCenterY + earthRadius * 0.5;

        signalBeams.push({
          startX: originX,
          startY: originY,
          targetX: radioX + (Math.random() - 0.5) * 80,
          targetY: radioY,
          progress: 0,
          speed: 0.85 + Math.random() * 0.5,
          color: Math.random() > 0.4 ? '#FF5A1F' : '#38BDF8',
          size: 2.2 + Math.random() * 1.5,
        });
      }

      // Draw signal beams flowing from Earth to the radio
      for (let i = signalBeams.length - 1; i >= 0; i--) {
        const beam = signalBeams[i];
        beam.progress += dt * beam.speed;

        if (beam.progress >= 1) {
          signalBeams.splice(i, 1);
          continue;
        }

        const currX = beam.startX + (beam.targetX - beam.startX) * beam.progress;
        const currY = beam.startY + (beam.targetY - beam.startY) * beam.progress;

        // Glowing pulse head
        ctx.beginPath();
        ctx.arc(currX, currY, beam.size, 0, Math.PI * 2);
        ctx.fillStyle = beam.color;
        ctx.shadowColor = beam.color;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Beam stream line
        ctx.beginPath();
        ctx.moveTo(beam.startX, beam.startY);
        ctx.lineTo(currX, currY);
        ctx.strokeStyle = beam.color;
        ctx.globalAlpha = (1 - beam.progress) * 0.45;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.globalAlpha = 1.0;
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0 bg-black"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}

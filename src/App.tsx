import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Globe2,
  Headphones,
  Play,
  Radio,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { radioEngine } from './audio/radioEngine';
import { CenterWavePlayer } from './components/CenterWavePlayer';
import { ResilientImage } from './components/ResilientImage';
import { StableGlobeMap } from './components/StableGlobeMap';
import {
  HERO_STUDIO_IMAGE,
  RADIO_STATIONS,
  type RadioRegion,
  type RadioStation,
} from './data/stations';

const REGIONS: RadioRegion[] = [
  'All',
  'Asia',
  'Europe',
  'Americas',
  'Africa & ME',
];

export default function App() {
  const [activeStation, setActiveStation] = useState<RadioStation>(
    RADIO_STATIONS[0]
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.72);
  const [isMuted, setIsMuted] = useState(false);
  const [regionFilter, setRegionFilter] = useState<RadioRegion>('All');

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      const next = !prev;
      if (next) {
        radioEngine.start(activeStation);
      } else {
        radioEngine.stop();
      }
      return next;
    });
  }, [activeStation]);

  const handleSelectStation = useCallback(
    (station: RadioStation, autoPlay = true) => {
      setActiveStation(station);
      if (autoPlay) {
        setIsPlaying(true);
        radioEngine.start(station);
      } else if (isPlaying) {
        radioEngine.updateStation(station);
      }
    },
    [isPlaying]
  );

  const handleStepStation = useCallback(
    (direction: -1 | 1) => {
      const idx = RADIO_STATIONS.findIndex((s) => s.id === activeStation.id);
      const nextIdx =
        (idx + direction + RADIO_STATIONS.length) % RADIO_STATIONS.length;
      const nextStation = RADIO_STATIONS[nextIdx];
      handleSelectStation(nextStation, isPlaying);
    },
    [activeStation.id, handleSelectStation, isPlaying]
  );

  const handleVolumeChange = (val: number) => {
    setVolume(val);
    if (isMuted && val > 0) {
      setIsMuted(false);
      radioEngine.setMuted(false);
    }
    radioEngine.setVolume(val);
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    radioEngine.setMuted(nextMuted);
  };

  // Keyboard shortcuts: Space to play/pause, Left/Right arrows to tune stations
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        handleStepStation(1);
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        handleStepStation(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTogglePlay, handleStepStation]);

  useEffect(() => {
    return () => {
      radioEngine.stop();
    };
  }, []);

  const filteredStations = useMemo(() => {
    if (regionFilter === 'All') return RADIO_STATIONS;
    return RADIO_STATIONS.filter((s) => s.region === regionFilter);
  }, [regionFilter]);

  // Featured 4 unique vibrant photography stations for editorial showcase
  const spotlightStations = useMemo(
    () =>
      filteredStations.slice(0, 4).length > 0
        ? filteredStations.slice(0, 4)
        : RADIO_STATIONS.slice(0, 4),
    [filteredStations]
  );

  return (
    <div className="min-h-screen bg-[#090A0F] text-[#F8FAFC]">
      {/* Top Bar: 3-Zone Contract */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#090A0F]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-8 px-6 py-4">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#tuner"
            className="font-display text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] rounded"
          >
            Meridian FM
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
          >
            <a
              href="#tuner"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Live Tuner
            </a>
            <a
              href="#globe"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              World Globe
            </a>
            <a
              href="#broadcasts"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Broadcasts
            </a>
            <a
              href="#frequencies"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Frequencies
            </a>
          </nav>

          {/* Zone 3: Single primary action */}
          <button
            type="button"
            onClick={handleTogglePlay}
            className="inline-flex items-center gap-2 rounded-lg bg-[#FF5A1F] px-4 py-2 text-xs font-semibold text-[#090A0F] hover:bg-[#FF703D] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#090A0F]"
          >
            <Headphones className="h-3.5 w-3.5" />
            <span>{isPlaying ? 'Pause Stream' : 'Listen Live'}</span>
          </button>
        </div>
      </header>

      <main>
        {/* Hero & Central Broadcast Console */}
        <section
          id="tuner"
          className="relative overflow-hidden border-b border-white/10"
        >
          {/* Ambient studio backdrop with measured scrim */}
          <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
            <img
              src={HERO_STUDIO_IMAGE}
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover opacity-20 scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#090A0F]/80 via-[#090A0F]/88 to-[#090A0F]" />
          </div>

          <div className="relative mx-auto max-w-[1320px] px-6 pt-10 pb-14 lg:pt-12 lg:pb-16">
            {/* Editorial Headline */}
            <div className="mb-8 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
              <div className="max-w-2xl">
                <h1
                  className="font-display font-bold tracking-tight text-white leading-[1.08]"
                  style={{
                    fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)',
                    textWrap: 'balance',
                  }}
                >
                  Global FM, tuned in real time.
                </h1>
                <p className="mt-3 text-base text-slate-300 leading-relaxed max-w-xl">
                  Press play to stream studio-grade frequencies with reactive
                  acoustic waves and track each live transmitter across the
                  world globe.
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-400 whitespace-nowrap shrink-0">
                <span className="font-mono text-slate-200 tabular-nums">
                  {activeStation.frequency}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {activeStation.city}, {activeStation.country}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeStation.bitrate}</span>
              </div>
            </div>

            {/* 3-Column Broadcast Console: Active Studio Art | CENTER Play + Audio Waves | Stable Globe Map */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Left Column (Desktop): Vibrant Station Studio Card & Audio Output */}
              <div className="order-3 lg:order-1 lg:col-span-4 flex flex-col justify-between rounded-2xl border border-white/10 bg-[#11131A]/95 overflow-hidden h-full">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#161922]">
                  <ResilientImage
                    src={activeStation.image}
                    alt={activeStation.imageAlt}
                    title={activeStation.name}
                    fallbackGradient={activeStation.fallbackGradient}
                    className="h-full w-full object-cover transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#11131A] via-black/35 to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5">
                    <p className="text-xs text-slate-200/90">
                      <span className="font-mono text-[#FF5A1F] tabular-nums">
                        {activeStation.frequency}
                      </span>
                      <span className="mx-1.5 text-slate-400">·</span>
                      <span>
                        {activeStation.city}, {activeStation.country}
                      </span>
                    </p>
                    <h2 className="mt-1 text-xl font-semibold text-white tracking-tight truncate">
                      {activeStation.name}
                    </h2>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6 space-y-5">
                  <div>
                    <p className="text-sm font-medium text-white">
                      {activeStation.showTitle}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Hosted by {activeStation.host} · {activeStation.genre} ·{' '}
                      {activeStation.schedule}
                    </p>
                    <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                      {activeStation.description}
                    </p>
                  </div>

                  {/* Volume Control */}
                  <div className="flex items-center gap-3 border-t border-white/10 pt-4">
                    <button
                      type="button"
                      onClick={handleToggleMute}
                      aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#171A23] text-slate-300 hover:text-white hover:border-white/25 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
                    >
                      {isMuted || volume === 0 ? (
                        <VolumeX className="h-4 w-4 text-slate-400" />
                      ) : (
                        <Volume2 className="h-4 w-4 text-[#FF5A1F]" />
                      )}
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={isMuted ? 0 : volume}
                      onChange={(e) =>
                        handleVolumeChange(parseFloat(e.target.value))
                      }
                      aria-label="Master volume"
                      className="radio-slider w-full"
                    />
                    <span className="w-10 text-right font-mono text-xs text-slate-400 tabular-nums shrink-0">
                      {Math.round((isMuted ? 0 : volume) * 100)}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Center-Front Column: Large Play Button + Animated Audio Waves */}
              <div className="order-1 lg:order-2 lg:col-span-4">
                <CenterWavePlayer
                  station={activeStation}
                  stations={RADIO_STATIONS}
                  isPlaying={isPlaying}
                  onTogglePlay={handleTogglePlay}
                  onPrevStation={() => handleStepStation(-1)}
                  onNextStation={() => handleStepStation(1)}
                  onSelectStation={(st) => handleSelectStation(st, true)}
                />
              </div>

              {/* Right Column: Stable Globe Map with Blinking Current FM Location */}
              <div className="order-2 lg:order-3 lg:col-span-4">
                <StableGlobeMap
                  stations={RADIO_STATIONS}
                  activeStation={activeStation}
                  isPlaying={isPlaying}
                  onSelectStation={(st) => handleSelectStation(st, true)}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Vibrant Studio Broadcasts Gallery */}
        <section
          id="broadcasts"
          className="mx-auto max-w-[1320px] px-6 py-16 border-b border-white/10"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Curated Global Broadcasts
              </h2>
              <p className="mt-2 text-sm text-slate-400 max-w-xl">
                Independent FM studios across continents. Select any broadcast
                to switch frequencies and lock the globe beacon onto its city.
              </p>
            </div>

            {/* Interactive Region Filter Buttons */}
            <div
              className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-[#11131A] p-1 self-start sm:self-auto"
              role="group"
              aria-label="Filter stations by region"
            >
              {REGIONS.map((region) => {
                const active = regionFilter === region;
                return (
                  <button
                    key={region}
                    type="button"
                    onClick={() => setRegionFilter(region)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                      active
                        ? 'bg-[#FF5A1F] text-[#090A0F] font-semibold'
                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {region}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Vibrant Photography Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {spotlightStations.map((station) => {
              const isCurrent = station.id === activeStation.id;
              return (
                <article
                  key={station.id}
                  className={`group flex flex-col rounded-2xl border overflow-hidden transition-colors bg-[#11131A] ${
                    isCurrent
                      ? 'border-[#FF5A1F]/70'
                      : 'border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#161922]">
                    <ResilientImage
                      src={station.image}
                      alt={station.imageAlt}
                      title={station.name}
                      fallbackGradient={station.fallbackGradient}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#11131A]/90 via-black/20 to-transparent" />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="text-xs text-slate-400">
                        <span className="font-mono text-[#FF5A1F] tabular-nums">
                          {station.frequency}
                        </span>
                        <span className="mx-1.5">·</span>
                        <span>{station.city}</span>
                        <span className="mx-1.5">·</span>
                        <span>{station.region}</span>
                      </p>

                      <h3 className="mt-2 text-lg font-semibold text-white tracking-tight">
                        {station.name}
                      </h3>

                      <p className="mt-1 text-sm text-slate-300">
                        {station.showTitle}
                      </p>
                      <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                        {station.host} · {station.genre}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between">
                      <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                        {station.schedule}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleSelectStation(station, true)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                          isCurrent && isPlaying
                            ? 'bg-[#FF5A1F] text-[#090A0F]'
                            : 'bg-[#181C26] text-white hover:bg-[#FF5A1F] hover:text-[#090A0F]'
                        }`}
                      >
                        <Play className="h-3 w-3 fill-current" />
                        <span>
                          {isCurrent && isPlaying ? 'Playing' : 'Tune In'}
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Section 3: Studio Showcase + Interactive Frequency Directory */}
        <section
          id="frequencies"
          className="mx-auto max-w-[1320px] px-6 py-16"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left: Wide 16:9 Architectural Studio Photograph */}
            <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-white/10 bg-[#11131A] overflow-hidden">
              <div className="relative aspect-[16/9] lg:aspect-auto lg:h-72 w-full overflow-hidden bg-[#161922]">
                <ResilientImage
                  src={HERO_STUDIO_IMAGE}
                  alt="Meridian FM flagship dark broadcast studio with warm amber VU meters and illuminated night skyline"
                  title="Meridian Flagship Studio"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#11131A] via-black/25 to-transparent" />
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#FF5A1F] font-medium">
                    <Radio className="h-4 w-4" />
                    <span>Analog Console · Global Relay</span>
                  </div>
                  <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
                    Crafted for midnight listeners
                  </h2>
                  <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                    Every Meridian FM frequency carries its local room acoustics,
                    warm analog console character, and real-time geographic lock
                    so you hear each city as the night unfolds.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-5">
                  <div>
                    <p className="font-mono text-xl font-semibold text-white tabular-nums">
                      {RADIO_STATIONS.length}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Live FM Cities
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-xl font-semibold text-white tabular-nums">
                      320
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      kbps Stream
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-xl font-semibold text-white tabular-nums">
                      24/7
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Global Relay
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Complete Frequency Index */}
            <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#11131A] p-6">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    World Frequency Directory
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Click any row to tune the center player and blink its
                    location on the globe
                  </p>
                </div>
                <Globe2 className="h-5 w-5 text-slate-400 shrink-0" />
              </div>

              <div className="divide-y divide-white/10 mt-2">
                {RADIO_STATIONS.map((station) => {
                  const selected = station.id === activeStation.id;
                  return (
                    <button
                      key={station.id}
                      type="button"
                      onClick={() => handleSelectStation(station, true)}
                      className={`w-full flex items-center justify-between gap-4 py-3.5 px-3 rounded-lg text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                        selected
                          ? 'bg-[#FF5A1F]/12'
                          : 'hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <span
                          className={`font-mono text-sm font-semibold tabular-nums w-20 shrink-0 ${
                            selected ? 'text-[#FF5A1F]' : 'text-slate-200'
                          }`}
                        >
                          {station.frequency}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-white truncate">
                            {station.name}
                          </p>
                          <p className="text-xs text-slate-400 truncate">
                            {station.city}, {station.country} · {station.genre}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        <span className="hidden sm:inline font-mono text-xs text-slate-400 tabular-nums">
                          {station.coordLabel}
                        </span>
                        <span
                          className={`text-xs font-medium px-2.5 py-1 rounded-md whitespace-nowrap ${
                            selected && isPlaying
                              ? 'bg-[#FF5A1F] text-[#090A0F]'
                              : selected
                                ? 'bg-white/15 text-white'
                                : 'text-slate-300 bg-white/5'
                          }`}
                        >
                          {selected && isPlaying
                            ? 'Live'
                            : selected
                              ? 'Tuned'
                              : 'Tune'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-white/10 bg-[#090A0F]">
        <div className="mx-auto flex max-w-[1320px] flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-6 py-8 text-xs text-slate-400">
          <div className="flex items-center gap-3">
            <span className="font-display text-sm font-semibold text-white">
              Meridian FM
            </span>
            <span aria-hidden="true">·</span>
            <span>Global Independent FM Network</span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <span>Space: Play / Pause</span>
            <span aria-hidden="true">·</span>
            <span>Left / Right Arrows: Change Frequency</span>
            <span aria-hidden="true">·</span>
            <span>© 2026 Meridian FM</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

import { useState } from 'react';
import { VintageRadioPlayer } from './VintageRadioPlayer';
import { CassetteDeckRadio } from './radioTypes/CassetteDeckRadio';
import { MilitaryFieldRadio } from './radioTypes/MilitaryFieldRadio';
import type { RadioStation } from '../data/stations';

interface RadioSwitcherContainerProps {
  activeStation: RadioStation;
  isPlaying: boolean;
  volume: number;
  onTogglePlay: () => void;
  onPrevStation: () => void;
  onNextStation: () => void;
  onVolumeChange: (vol: number) => void;
  designIndex?: number;
  onDesignChange?: (index: number) => void;
  audioError?: string | null;
}

export interface RadioDesignMeta {
  id: string;
  name: string;
  shortLabel: string;
}

export const RADIO_DESIGNS: RadioDesignMeta[] = [
  {
    id: 'meridian-1974',
    name: '1974 Meridian Brass Console',
    shortLabel: 'Console',
  },
  {
    id: 'gold-cassette',
    name: '1982 Champagne Gold Cassette',
    shortLabel: 'Cassette',
  },
  {
    id: 'military-handset',
    name: '1942 Military Field Handset',
    shortLabel: 'Handset',
  },
];

export function RadioSwitcherContainer({
  activeStation,
  isPlaying,
  volume,
  onTogglePlay,
  onPrevStation,
  onNextStation,
  onVolumeChange,
  designIndex: controlledIndex,
  onDesignChange,
  audioError,
}: RadioSwitcherContainerProps) {
  const [internalIndex, setInternalIndex] = useState(0);
  const rawIndex = controlledIndex !== undefined ? controlledIndex : internalIndex;
  const designIndex = rawIndex >= 0 && rawIndex < RADIO_DESIGNS.length ? rawIndex : 0;

  const handleSelectDesign = (idx: number) => {
    setInternalIndex(idx);
    onDesignChange?.(idx);
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto flex flex-col items-center">
      {/* Active Radio Component */}
      <div className={`w-full h-[360px] sm:h-[400px] flex items-center justify-center transition-all duration-300 z-10 ${designIndex === 0 || designIndex === 1 ? '-translate-y-4 sm:-translate-y-6' : ''}`}>
        {designIndex === 0 && (
          <VintageRadioPlayer
            activeStation={activeStation}
            isPlaying={isPlaying}
            volume={volume}
            onTogglePlay={onTogglePlay}
            onPrevStation={onPrevStation}
            onNextStation={onNextStation}
            onVolumeChange={onVolumeChange}
            audioError={audioError}
          />
        )}

        {designIndex === 1 && (
          <CassetteDeckRadio
            activeStation={activeStation}
            isPlaying={isPlaying}
            volume={volume}
            onTogglePlay={onTogglePlay}
            onPrevStation={onPrevStation}
            onNextStation={onNextStation}
            onVolumeChange={onVolumeChange}
            audioError={audioError}
          />
        )}

        {designIndex === 2 && (
          <MilitaryFieldRadio
            activeStation={activeStation}
            isPlaying={isPlaying}
            volume={volume}
            onTogglePlay={onTogglePlay}
            onPrevStation={onPrevStation}
            onNextStation={onNextStation}
            onVolumeChange={onVolumeChange}
            audioError={audioError}
          />
        )}
      </div>

      {/* Bottom Radio Types Switcher Panel (Console, Cassette, Handset) */}
      <div
        className="flex items-center justify-center gap-2.5 mt-3 z-10 px-3 py-1.5 rounded-xl bg-black/30 backdrop-blur-xs border border-white/10"
        role="tablist"
        aria-label="Select radio design format"
      >
        {RADIO_DESIGNS.map((d, idx) => {
          const isActive = idx === designIndex;
          return (
            <button
              key={d.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleSelectDesign(idx)}
              title={d.name}
              className={`flex flex-col items-center justify-center p-1.5 rounded-lg transition-all duration-150 cursor-pointer border focus-visible:outline-none ${
                isActive
                  ? 'border-[#FF5A1F] bg-[#FF5A1F]/10 shadow-[0_0_10px_rgba(255,90,31,0.35)] scale-105'
                  : 'border-white/10 bg-black/20 hover:border-white/30 hover:bg-white/10 opacity-80 hover:opacity-100'
              }`}
            >
              {/* Crisp Miniature Radio Thumbnail */}
              <div className="w-10 h-7 rounded flex items-center justify-center relative overflow-hidden bg-black/20 p-0.5">
                {idx === 0 && (
                  <div className="w-full h-full p-0.5 flex flex-col justify-between border border-[#E8C177]/55 rounded-xs bg-[#16120D]">
                    <div className="flex items-center justify-between px-0.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#E8C177]" />
                      <div className="w-3 h-1 bg-[#E8C177]/70 rounded-xs" />
                    </div>
                    <div className="flex items-center justify-between px-0.5">
                      <div className="w-3 h-2 rounded-xs speaker-mesh" />
                      <div className="grid grid-cols-2 gap-0.5">
                        <span className="w-0.5 h-0.5 rounded-full bg-[#E8C177]" />
                        <span className="w-0.5 h-0.5 rounded-full bg-[#E8C177]" />
                      </div>
                    </div>
                  </div>
                )}

                {idx === 1 && (
                  <div className="w-full h-full p-0.5 flex flex-col justify-between border border-[#E8C177]/75 rounded-xs bg-gradient-to-br from-[#3A2B14] to-[#120D07]">
                    <div className="w-full h-1.5 rounded-[1px] bg-[#E8C177]/45" />
                    <div className="flex items-center justify-around px-1">
                      <span className="w-2 h-2 rounded-full border border-[#E8C177] bg-black" />
                      <span className="w-2 h-1 rounded-[1px] bg-black/80 border border-[#E8C177]/40" />
                      <span className="w-2 h-2 rounded-full border border-[#E8C177] bg-black" />
                    </div>
                  </div>
                )}

                {idx === 2 && (
                  <img
                    src="/assets/aistudio/vintage_handset_radio.png"
                    alt="Handset"
                    className="w-full h-full object-contain"
                  />
                )}
              </div>

              <span
                className={`text-[9px] font-mono mt-0.5 tracking-tight font-medium ${
                  isActive ? 'text-[#FF5A1F] font-bold' : 'text-slate-400'
                }`}
              >
                {d.shortLabel}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

import { useState } from 'react';
import { VintageRadioPlayer } from './VintageRadioPlayer';
import { CassetteDeckRadio } from './radioTypes/CassetteDeckRadio';
import { GramophonePlayer } from './radioTypes/GramophonePlayer';
import { CyberRackRadio } from './radioTypes/CyberRackRadio';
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
    id: 'gramophone-vintage',
    name: '1902 Antique Brass Gramophone',
    shortLabel: 'Gramophone',
  },
  {
    id: 'stereo-boombox',
    name: '1978 Chrome Boombox Stereo',
    shortLabel: 'Stereo',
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
}: RadioSwitcherContainerProps) {
  const [internalIndex, setInternalIndex] = useState(0);
  const designIndex = controlledIndex !== undefined ? controlledIndex : internalIndex;

  const handleSelectDesign = (idx: number) => {
    setInternalIndex(idx);
    onDesignChange?.(idx);
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto flex flex-col items-center">
      {/* Active Radio Component */}
      <div className="w-full flex justify-center transition-all duration-300 z-10">
        {designIndex === 0 && (
          <VintageRadioPlayer
            activeStation={activeStation}
            isPlaying={isPlaying}
            volume={volume}
            onTogglePlay={onTogglePlay}
            onPrevStation={onPrevStation}
            onNextStation={onNextStation}
            onVolumeChange={onVolumeChange}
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
          />
        )}

        {designIndex === 2 && (
          <GramophonePlayer
            activeStation={activeStation}
            isPlaying={isPlaying}
            volume={volume}
            onTogglePlay={onTogglePlay}
            onPrevStation={onPrevStation}
            onNextStation={onNextStation}
            onVolumeChange={onVolumeChange}
          />
        )}

        {designIndex === 3 && (
          <CyberRackRadio
            activeStation={activeStation}
            isPlaying={isPlaying}
            volume={volume}
            onTogglePlay={onTogglePlay}
            onPrevStation={onPrevStation}
            onNextStation={onNextStation}
            onVolumeChange={onVolumeChange}
          />
        )}

        {designIndex === 4 && (
          <MilitaryFieldRadio
            activeStation={activeStation}
            isPlaying={isPlaying}
            volume={volume}
            onTogglePlay={onTogglePlay}
            onPrevStation={onPrevStation}
            onNextStation={onNextStation}
            onVolumeChange={onVolumeChange}
          />
        )}
      </div>

      {/* Bottom Radio Types Buttons Panel with 90% Transparent Background (bg-black/10) */}
      <div
        className="flex items-center justify-center gap-2.5 mt-3 z-10 px-3 py-1.5 rounded-xl bg-black/10 backdrop-blur-xs border border-white/10"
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
                  : 'border-white/10 bg-black/10 hover:border-white/30 hover:bg-white/10 opacity-80 hover:opacity-100'
              }`}
            >
              {/* Thumbnail Container showing exact image for each radio device */}
              <div className="w-10 h-7 rounded flex items-center justify-center relative overflow-hidden bg-black/10 p-0.5">
                {idx === 0 && (
                  /* 1974 Brass Console Thumbnail */
                  <div className="w-full h-full p-0.5 flex flex-col justify-between border border-[#E8C177]/50 rounded-xs bg-[#16120D]">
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
                  /* Exact Cassette Image without outer black background */
                  <img
                    src="https://lh3.googleusercontent.com/aida/ALJJyrBOWSK0peYkiFbYjXozbORFk2TNjHAG4zG1e5TvvD42osczig6cpXO1nCU_qY3iqf5ZddwjtA7qO8eV8KOYQa_0PWHNf1k594bqbMNWqSRQg4Sgm6bhrJfY_XYac7R_IphjopDoToq7-zW8E4s1yZ_uihrsrIiydpzmj8F_hKmUu-5SviQMH_j9lvhlR82oMu_4mxMiSEcanhZlUmgQuyuda5Ai0V48wa1d4NEMdMvlKuSLF9SjUnXijT_m8UbeMK0"
                    alt="Cassette"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                    style={{
                      clipPath: 'inset(10.2% 5.5% 11.5% 5.7% round 3px)',
                    }}
                  />
                )}

                {idx === 2 && (
                  /* Exact Gramophone Image without white background */
                  <div
                    className="w-full h-full relative isolate flex items-center justify-center"
                    style={{
                      clipPath:
                        'polygon(38% 7%, 58% 7%, 68% 12%, 75% 21%, 76% 32%, 73% 43%, 70% 53%, 80% 57%, 81% 66%, 87% 69%, 87% 76%, 81% 78%, 81% 89.5%, 19% 89.5%, 19% 57%, 27% 54%, 34% 47%, 29% 41%, 23% 33%, 22% 22%, 28% 12%)',
                    }}
                  >
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(180deg, #E2BE78 0%, #C89E51 45%, #5E4026 55%, #2D1D11 100%)',
                      }}
                    />
                    <img
                      src="https://lh3.googleusercontent.com/aida/ALJJyrD8hhzMttT6PRKwSZa_o5JZCW3s4GxPRZS2VnB2xCP8WQr2aSfAzuJPVxTXwG5lTcTkGFft3TAr9HhoIr0i9b9MuFksJhgr4O7WSGbdrb0To5VuZ2phhZBP3sKshnlJIU_O6n6lmgKvgHu1ni_jCLHKL99aVf4nDCIwirKDEBKRHOxl5F2q1MfFWiW9ZbLcewh8tJXCcJdT2gZM4zRu4yPrzzwrsfnk8spJJU4aq6jE5sLxmzlk3hH_5Z1LrZbia9HD"
                      alt="Gramophone"
                      referrerPolicy="no-referrer"
                      className="relative w-full h-full object-contain mix-blend-multiply brightness-105 contrast-110"
                    />
                  </div>
                )}

                {idx === 3 && (
                  /* Exact Vintage Boombox Stereo Image without outer black background */
                  <img
                    src="https://lh3.googleusercontent.com/aida/ALJJyrDsSgF73J4UJnQV5XFXoSKiZFg-8_RRVdn-5J6sMWTZSkHjOHvjTbL6o7U7ume0veZ-oD_TlZ9TjCyB5ezqdN4hR1q9PgcjgKgAa3U6G5-wq7jfDOycOVQ5qoCehPGxTULTo-3BGyF9tDMcm-62NyqcPWTItq4xeXS1Wb2Zxg4LNLI8ATer9F_lKY1jTqAeOXXDp3CocU41uoZmmDKddIUpVQjNz5RkiRf7z0O73Xrv8CfMkCkoiHpFMaib3luI"
                    alt="Stereo"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain mix-blend-lighten"
                    style={{
                      clipPath:
                        'polygon(16% 14%, 84% 14%, 84% 28.5%, 92.5% 28.5%, 92.5% 86.5%, 7.5% 86.5%, 7.5% 28.5%, 16% 28.5%)',
                    }}
                  />
                )}

                {idx === 4 && (
                  /* Exact Vintage Military Handset Image with transparent background */
                  <img
                    src="/assets/aistudio/vintage_handset_radio.png"
                    alt="Handset"
                    className="w-full h-full object-contain"
                  />
                )}
              </div>

              {/* Tiny Label under thumbnail */}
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

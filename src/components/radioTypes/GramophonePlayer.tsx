import { useEffect, useRef } from 'react';
import { type RadioStation } from '../../data/stations';

interface GramophonePlayerProps {
  activeStation: RadioStation;
  isPlaying: boolean;
  volume: number;
  onTogglePlay: () => void;
  onPrevStation: () => void;
  onNextStation: () => void;
  onVolumeChange: (vol: number) => void;
}

const GRAMOPHONE_HTML_SRC = '/assets/aistudio/vintage_gramophone_player__1__78f3725b.html';

export function GramophonePlayer({
  activeStation,
  isPlaying,
  volume,
  onTogglePlay,
  onPrevStation,
  onNextStation,
  onVolumeChange,
}: GramophonePlayerProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const syncStateToIframe = () => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      {
        type: 'SYNC_STATE',
        freq: activeStation.frequency || activeStation.name,
        meta: `${activeStation.city} • ${activeStation.genre}`,
        isPlaying,
        volume: Math.round(volume * 100),
      },
      '*'
    );
  };

  useEffect(() => {
    syncStateToIframe();
  }, [activeStation, isPlaying, volume]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      const data = event.data;
      if (!data || typeof data !== 'object') return;

      if (data.type === 'GRAMOPHONE_READY') {
        syncStateToIframe();
      } else if (data.type === 'GRAMOPHONE_ACTION') {
        if (data.action === 'prev') {
          onPrevStation();
        } else if (data.action === 'next') {
          onNextStation();
        } else if (data.action === 'togglePlay') {
          onTogglePlay();
        } else if (data.action === 'volume' && typeof data.volume === 'number') {
          onVolumeChange(Math.max(0, Math.min(1, data.volume / 100)));
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onPrevStation, onNextStation, onTogglePlay, onVolumeChange, activeStation, isPlaying, volume]);

  return (
    <div className="relative w-full max-w-[540px] mx-auto flex flex-col items-center justify-center py-1 select-none">
      <div className="relative w-full aspect-[3/4] max-h-[620px] rounded-2xl overflow-hidden bg-black">
        <iframe
          ref={iframeRef}
          src={GRAMOPHONE_HTML_SRC}
          title="Interactive Vintage Brass Gramophone"
          onLoad={syncStateToIframe}
          className="w-full h-full border-0 bg-black block"
          scrolling="no"
        />
      </div>
    </div>
  );
}

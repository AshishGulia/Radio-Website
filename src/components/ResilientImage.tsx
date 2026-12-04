import { useEffect, useState } from 'react';
import {
  Disc3,
  Guitar,
  Headphones,
  Mic2,
  Music,
  Music2,
  Piano,
  Radio,
  Sparkles,
  Waves,
} from 'lucide-react';

export type GenreIconKind =
  | 'guitar'
  | 'vinyl'
  | 'mic'
  | 'piano'
  | 'synth'
  | 'brass'
  | 'waves'
  | 'sparkles'
  | 'headphones'
  | 'radio'
  | 'music';

interface ResilientImageProps {
  src: string;
   fallbackSrc?: string;
  alt: string;
  title?: string;
  fallbackGradient?: string;
  iconKind?: GenreIconKind;
  hideFallbackLabel?: boolean;
  className?: string;
}

function renderGenreIcon(kind: GenreIconKind, className: string) {
  switch (kind) {
    case 'guitar':
      return <Guitar className={className} strokeWidth={1.75} />;
    case 'vinyl':
      return <Disc3 className={className} strokeWidth={1.75} />;
    case 'mic':
      return <Mic2 className={className} strokeWidth={1.75} />;
    case 'piano':
      return <Piano className={className} strokeWidth={1.75} />;
    case 'synth':
      return <Headphones className={className} strokeWidth={1.75} />;
    case 'brass':
      return <Music className={className} strokeWidth={1.75} />;
    case 'waves':
      return <Waves className={className} strokeWidth={1.75} />;
    case 'sparkles':
      return <Sparkles className={className} strokeWidth={1.75} />;
    case 'headphones':
      return <Headphones className={className} strokeWidth={1.75} />;
    case 'music':
      return <Music2 className={className} strokeWidth={1.75} />;
    case 'radio':
    default:
      return <Radio className={className} strokeWidth={1.75} />;
  }
}

function isUsableUrl(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  );
}

export function ResilientImage({
  src,
  fallbackSrc,
  alt,
  title,
  fallbackGradient = 'from-slate-900 via-zinc-900 to-slate-950',
  iconKind = 'music',
  hideFallbackLabel = false,
  className = '',
}: ResilientImageProps) {
  const [stage, setStage] = useState<'primary' | 'secondary' | 'icon'>('primary');

  useEffect(() => {
    if (isUsableUrl(src)) {
      setStage('primary');
    } else if (isUsableUrl(fallbackSrc)) {
      setStage('secondary');
    } else {
      setStage('icon');
    }
  }, [src, fallbackSrc]);

  const activeSrc =
    stage === 'primary' && isUsableUrl(src)
      ? src
      : stage === 'secondary' && isUsableUrl(fallbackSrc)
        ? fallbackSrc!
        : null;

  if (!activeSrc || stage === 'icon') {
    const isCssGradient = fallbackGradient.includes('gradient(');
    return (
      <div
        className={`flex flex-col items-center justify-center ${
          isCssGradient ? '' : `bg-gradient-to-br ${fallbackGradient}`
        } p-2 text-center select-none ${className}`}
        style={isCssGradient ? { background: fallbackGradient } : undefined}
        role="img"
        aria-label={alt || title || 'Music artwork'}
      >
        <div className="w-8 h-8 rounded-full bg-black/35 border border-white/15 flex items-center justify-center shadow-inner">
          {renderGenreIcon(iconKind, 'w-4 h-4 text-[#FF5A1F]')}
        </div>
        {!hideFallbackLabel && title && (
          <span className="mt-1.5 text-[10px] font-medium text-slate-200/90 line-clamp-1 px-1">
            {title}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => {
        if (stage === 'primary' && isUsableUrl(fallbackSrc) && fallbackSrc !== src) {
          setStage('secondary');
        } else {
          setStage('icon');
        }
      }}
      className={className}
    />
  );
}

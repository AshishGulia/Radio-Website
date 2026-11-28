import { useState } from 'react';
import { Radio } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  title: string;
  fallbackGradient?: string;
  className?: string;
}

export function ResilientImage({
  src,
  alt,
  title,
  fallbackGradient = 'from-slate-900 via-zinc-900 to-slate-950',
  className = '',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  const isValidSrc = src && src.trim() !== '' && src.startsWith('https://');

  if (failed || !isValidSrc) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br ${fallbackGradient} p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Radio className="h-8 w-8 text-[#FF5A1F] mb-2" strokeWidth={1.75} />
        <span className="text-sm font-medium text-slate-200">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

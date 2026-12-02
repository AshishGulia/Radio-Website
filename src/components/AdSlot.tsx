import React from 'react';

interface AdSlotProps {
  format?: 'horizontal' | 'rectangle' | 'vertical';
  className?: string;
  slotId?: string;
}

export function AdSlot({
  format = 'horizontal',
  className = '',
  slotId = '1234567890',
}: AdSlotProps) {
  const minHeightClass =
    format === 'rectangle'
      ? 'min-h-[250px]'
      : format === 'vertical'
        ? 'min-h-[600px]'
        : 'min-h-[90px]';

  return (
    <div className={`my-4 flex flex-col items-center w-full ${className}`}>
      <span className="mb-1 text-[10px] uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono select-none">
        Advertisement
      </span>
      <div
        className={`w-full ${minHeightClass} rounded-xl border border-dashed border-zinc-300 dark:border-white/15 bg-zinc-100/80 dark:bg-zinc-900/40 p-4 flex flex-col items-center justify-center text-center transition-colors hover:border-[#FF5A1F]/50`}
      >
        {/* AdSense Ready Placeholder Container */}
        {/* Swap this inner block with <ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-XXXXXXXXXXXXXXXX" data-ad-slot="..."></ins><script>(adsbygoogle = window.adsbygoogle || []).push({});</script> */}
        <div className="flex flex-col items-center justify-center gap-1.5 opacity-60 hover:opacity-100 transition-opacity">
          <div className="h-2 w-24 rounded bg-zinc-300 dark:bg-white/20" />
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Ad Banner Space ({format})
          </span>
          <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-mono">
            Slot ID: {slotId}
          </span>
        </div>
      </div>
    </div>
  );
}

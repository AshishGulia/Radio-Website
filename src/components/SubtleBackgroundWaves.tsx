import { useEffect, useRef } from 'react';

export function SubtleBackgroundWaves() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    let step = 0;
    const render = () => {
      step += 0.006;
      ctx.clearRect(0, 0, width, height);

      // Draw subtle classy sine waves for beat/rhythm animation
      const waves = [
        { yOffset: height * 0.35, freq: 0.0025, amp: 26, speed: 0.9, color: 'rgba(255, 90, 31, 0.06)' },
        { yOffset: height * 0.55, freq: 0.002, amp: 34, speed: 0.6, color: 'rgba(56, 189, 248, 0.045)' },
        { yOffset: height * 0.75, freq: 0.0035, amp: 20, speed: 1.1, color: 'rgba(255, 255, 255, 0.025)' },
      ];

      waves.forEach((w) => {
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width; x += 20) {
          const y = w.yOffset + Math.sin(x * w.freq + step * w.speed) * w.amp + Math.cos(x * 0.001 - step) * 12;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height);
        ctx.fillStyle = w.color;
        ctx.fill();
      });

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-50">
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}

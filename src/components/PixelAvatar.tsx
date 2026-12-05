'use client';

import { useEffect, useRef } from 'react';
import type { SpriteConfig } from '@/types';
import { drawCharacter } from '@/game/animations/spriteFrames';

export function PixelAvatar({ sprite, accent, size = 56 }: { sprite: SpriteConfig; accent: string; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    ctx.clearRect(0, 0, 16, 24);
    drawCharacter(ctx, 0, 0, sprite, { dir: 'down', phase: 0, arms: 'down', blink: false });
  }, [sprite]);
  return (
    <div
      className="flex shrink-0 items-end justify-center overflow-hidden rounded-xl"
      style={{ width: size, height: size, backgroundColor: `${accent}26`, border: `1px solid ${accent}55` }}
    >
      <canvas
        ref={ref}
        width={16}
        height={24}
        aria-hidden
        style={{ height: size * 0.9, width: size * 0.9 * (16 / 24), imageRendering: 'pixelated' }}
      />
    </div>
  );
}

'use client';

import { useEffect, useRef } from 'react';
import type Phaser from 'phaser';

/** Membungkus Phaser. Instance dibuat di client saja dan di-destroy saat unmount. */
export default function OfficeCanvas() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let game: Phaser.Game | null = null;
    let cancelled = false;
    (async () => {
      const mod = await import('@/game/createGame');
      if (cancelled || !hostRef.current) return;
      game = mod.createOfficeGame(hostRef.current);
    })();
    return () => {
      cancelled = true;
      if (game) {
        game.destroy(true);
        game = null;
      }
    };
  }, []);

  return <div ref={hostRef} className="absolute inset-0" aria-label="Kanvas kantor virtual" role="img" />;
}

import Phaser from 'phaser';
import type { SpriteConfig } from '@/types';
import { FRAME_DEFS, FRAME_H, FRAME_W, SHEET_COLS, drawCharacter } from '../animations/spriteFrames';

export function registerCharacterTextures(scene: Phaser.Scene, id: string, sprite: SpriteConfig): string {
  const key = `char_${id}`;
  if (scene.textures.exists(key)) return key;
  const rows = Math.ceil(FRAME_DEFS.length / SHEET_COLS);
  const tex = scene.textures.createCanvas(key, SHEET_COLS * FRAME_W, rows * FRAME_H);
  if (!tex) return key;
  const ctx = tex.getContext();
  FRAME_DEFS.forEach((def, i) => {
    const x = (i % SHEET_COLS) * FRAME_W;
    const y = Math.floor(i / SHEET_COLS) * FRAME_H;
    drawCharacter(ctx, x, y, sprite, def.pose);
    tex.add(def.name, 0, x, y, FRAME_W, FRAME_H);
  });
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
  return key;
}

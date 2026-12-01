import type { Direction, SpriteConfig } from '@/types';
import type { EmpRuntime } from '@/lib/simulation-engine';

/* Sprite pixel-art orisinal 16x24, digambar prosedural di canvas (tanpa aset berhak cipta). */

export const FRAME_W = 16;
export const FRAME_H = 24;
export const SHEET_COLS = 8;

export type ArmPose = 'down' | 'type_a' | 'type_b' | 'type_idle' | 'drink' | 'cheer_a' | 'cheer_b';

export interface PoseSpec {
  dir: Direction;
  phase: 0 | 1 | 2 | 3;
  arms: ArmPose;
  blink: boolean;
}

export const FRAME_DEFS: Array<{ name: string; pose: PoseSpec }> = (() => {
  const defs: Array<{ name: string; pose: PoseSpec }> = [];
  const dirs: Direction[] = ['down', 'up', 'left', 'right'];
  const phases: Array<0 | 1 | 2 | 3> = [0, 1, 2, 3];
  for (const d of dirs) {
    for (const p of phases) {
      defs.push({ name: `walk_${d}_${p}`, pose: { dir: d, phase: p, arms: 'down', blink: false } });
    }
  }
  defs.push({ name: 'seat_up_idle', pose: { dir: 'up', phase: 0, arms: 'type_idle', blink: false } });
  defs.push({ name: 'seat_up_a', pose: { dir: 'up', phase: 0, arms: 'type_a', blink: false } });
  defs.push({ name: 'seat_up_b', pose: { dir: 'up', phase: 0, arms: 'type_b', blink: false } });
  defs.push({ name: 'drink', pose: { dir: 'down', phase: 0, arms: 'drink', blink: false } });
  defs.push({ name: 'cheer_a', pose: { dir: 'down', phase: 0, arms: 'cheer_a', blink: false } });
  defs.push({ name: 'cheer_b', pose: { dir: 'down', phase: 0, arms: 'cheer_b', blink: false } });
  defs.push({ name: 'blink', pose: { dir: 'down', phase: 0, arms: 'down', blink: true } });
  return defs;
})();

function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v + 255 * amt)));
  const r = f((n >> 16) & 255);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `rgb(${r},${g},${b})`;
}

export function drawCharacter(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  s: SpriteConfig,
  pose: PoseSpec,
): void {
  const flip = pose.dir === 'right';
  const side = pose.dir === 'left' || pose.dir === 'right';
  const back = pose.dir === 'up';
  const r = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    const px = flip ? FRAME_W - x - w : x;
    ctx.fillRect(ox + px, oy + y, w, h);
  };
  const shoe = '#1b1f2a';
  const shirtDark = shade(s.shirt, -0.12);
  const p = pose.phase;

  if (side) {
    // kaki
    const legs: Array<Array<[number, number]>> = [
      [[6, 5], [8, 5]],
      [[4, 5], [9, 4]],
      [[6, 5], [8, 5]],
      [[9, 4], [4, 5]],
    ];
    for (const [lx, len] of legs[p]) {
      r(lx, 17, 2, len, s.pants);
      r(lx - 1, 17 + len, 3, 2, shoe);
    }
    // badan
    r(5, 10, 6, 7, s.shirt);
    const armX = p === 1 ? 5 : p === 3 ? 9 : 7;
    r(armX, 10, 2, 6, shirtDark);
    r(armX, 16, 2, 1, s.skin);
    // kepala
    r(7, 9, 2, 1, s.skin);
    r(5, 3, 6, 6, s.skin);
    r(4, 6, 1, 1, s.skin);
    r(5, 1, 6, 3, s.hair);
    r(8, 3, 3, 5, s.hair);
    if (s.longHair) r(8, 3, 3, 9, s.hair);
    r(6, 6, 1, 1, pose.blink ? '#6b4a3a' : '#1a1a2e');
    if (s.glasses) r(5, 5, 3, 1, '#2b2b2b');
    if (s.headset) {
      r(7, 4, 3, 1, '#222');
      r(9, 4, 1, 4, '#222');
    }
    return;
  }

  // kaki (depan/belakang)
  const lLen = p === 1 ? 4 : 5;
  const rLen = p === 3 ? 4 : 5;
  r(5, 17, 3, lLen, s.pants);
  r(8, 17, 3, rLen, s.pants);
  r(5, 17 + lLen, 3, 2, shoe);
  r(8, 17 + rLen, 3, 2, shoe);
  // badan
  r(4, 10, 8, 7, s.shirt);
  if (!back) {
    r(7, 10, 2, 1, s.skin);
    if (s.tie) r(7, 11, 2, 5, s.tie);
  }
  // lengan
  switch (pose.arms) {
    case 'down':
      r(3, 10, 1, 6, shirtDark);
      r(12, 10, 1, 6, shirtDark);
      r(3, 16, 1, 1, s.skin);
      r(12, 16, 1, 1, s.skin);
      break;
    case 'type_idle':
      r(3, 10, 1, 3, shirtDark);
      r(12, 10, 1, 3, shirtDark);
      r(3, 13, 1, 1, s.skin);
      r(12, 13, 1, 1, s.skin);
      break;
    case 'type_a':
      r(3, 10, 1, 2, shirtDark);
      r(12, 10, 1, 3, shirtDark);
      r(3, 12, 2, 1, s.skin);
      r(11, 13, 2, 1, s.skin);
      break;
    case 'type_b':
      r(3, 10, 1, 3, shirtDark);
      r(12, 10, 1, 2, shirtDark);
      r(3, 13, 2, 1, s.skin);
      r(11, 12, 2, 1, s.skin);
      break;
    case 'drink':
      r(3, 10, 1, 6, shirtDark);
      r(3, 16, 1, 1, s.skin);
      r(12, 10, 1, 2, shirtDark);
      r(10, 9, 3, 1, shirtDark);
      break;
    case 'cheer_a':
      r(2, 5, 1, 6, shirtDark);
      r(13, 5, 1, 6, shirtDark);
      r(2, 4, 1, 1, s.skin);
      r(13, 4, 1, 1, s.skin);
      break;
    case 'cheer_b':
      r(3, 6, 1, 5, shirtDark);
      r(12, 6, 1, 5, shirtDark);
      r(3, 5, 1, 1, s.skin);
      r(12, 5, 1, 1, s.skin);
      break;
  }
  // kepala
  r(7, 9, 2, 1, s.skin);
  if (back) {
    r(4, 1, 8, 8, s.hair);
    if (s.longHair) r(4, 3, 8, 9, s.hair);
    if (s.headset) r(4, 4, 1, 3, '#222');
    if (s.headset) r(11, 4, 1, 3, '#222');
    return;
  }
  r(5, 3, 6, 6, s.skin);
  r(4, 1, 8, 3, s.hair);
  r(5, 3, 6, 1, s.hair);
  r(4, 3, 1, 4, s.hair);
  r(11, 3, 1, 4, s.hair);
  if (s.longHair) {
    r(4, 3, 1, 9, s.hair);
    r(11, 3, 1, 9, s.hair);
  }
  const eye = pose.blink ? '#6b4a3a' : '#1a1a2e';
  r(6, 6, 1, 1, eye);
  r(9, 6, 1, 1, eye);
  r(7, 8, 2, 1, '#b0605a');
  if (s.glasses) {
    r(5, 5, 3, 3, '#2b2b2b');
    r(8, 5, 3, 3, '#2b2b2b');
    r(6, 6, 1, 1, '#d8ecff');
    r(9, 6, 1, 1, '#d8ecff');
  }
  if (s.headset) {
    r(4, 3, 8, 1, '#222');
    r(4, 4, 1, 3, '#222');
    r(11, 4, 1, 3, '#222');
    r(10, 8, 2, 1, '#222');
  }
  if (pose.arms === 'drink') {
    r(9, 7, 3, 3, '#f1f5f9');
    r(9, 7, 3, 1, '#cbd5e1');
  }
}

/** Pilih frame sprite berdasar status + waktu simulasi (berhenti saat pause). */
export function pickFrame(
  rt: Pick<EmpRuntime, 'status' | 'dir' | 'seated'>,
  t: number,
  seed: number,
): { frame: string; hop: number } {
  const stand = `walk_${rt.dir}_0`;
  switch (rt.status) {
    case 'walking':
      return { frame: `walk_${rt.dir}_${Math.floor(t / 130 + seed * 10) % 4}`, hop: 0 };
    case 'working':
      if (rt.seated && rt.dir === 'up') {
        return { frame: Math.floor(t / 180 + seed * 10) % 2 === 0 ? 'seat_up_a' : 'seat_up_b', hop: 0 };
      }
      return { frame: stand, hop: 0 };
    case 'thinking':
      return { frame: rt.seated && rt.dir === 'up' ? 'seat_up_idle' : stand, hop: 0 };
    case 'coffee_break':
      return { frame: Math.floor(t / 600) % 2 === 0 ? 'drink' : 'walk_down_0', hop: 0 };
    case 'celebrating':
      return {
        frame: Math.floor(t / 160) % 2 === 0 ? 'cheer_a' : 'cheer_b',
        hop: -Math.abs(Math.sin(t / 160)) * 6,
      };
    case 'meeting':
      return { frame: stand, hop: 0 };
    default:
      if (rt.seated && rt.dir === 'up') return { frame: 'seat_up_idle', hop: 0 };
      if (rt.dir === 'down' && (t + seed * 1000) % 4200 < 160) return { frame: 'blink', hop: 0 };
      return { frame: stand, hop: 0 };
  }
}

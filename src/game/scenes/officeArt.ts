import {
  BAND,
  CORRIDOR_RECT,
  CORRIDOR_Y,
  ROOMS,
  WALL,
  WORLD_H,
  WORLD_W,
  type FloorKind,
  type FurnitureType,
  type RoomDef,
} from '@/lib/office-layout';

/* Semua seni pixel digambar prosedural di canvas 2D (orisinal, tanpa aset eksternal). */

type Ctx = CanvasRenderingContext2D;

const R = (ctx: Ctx, c: string, x: number, y: number, w: number, h: number) => {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};

const hash = (a: number, b: number) => (((a * 73856093) ^ (b * 19349663)) >>> 0) % 1000;

/* ------------------------------ Lantai ------------------------------ */

function floorPattern(ctx: Ctx, x: number, y: number, w: number, h: number, kind: FloorKind, base: string, alt: string) {
  R(ctx, base, x, y, w, h);
  if (kind === 'wood') {
    for (let yy = y, row = 0; yy < y + h; yy += 16, row++) {
      if (row % 2 === 0) R(ctx, alt, x, yy, w, 16);
      R(ctx, 'rgba(0,0,0,0.18)', x, yy, w, 1);
      for (let xx = x + (row % 2) * 40; xx < x + w; xx += 80) {
        R(ctx, 'rgba(0,0,0,0.14)', xx + (hash(xx, yy) % 30), yy, 1, 16);
      }
    }
  } else if (kind === 'carpet') {
    for (let yy = y; yy < y + h; yy += 8) {
      for (let xx = x; xx < x + w; xx += 8) {
        if (((xx - x) / 8 + (yy - y) / 8) % 2 === 0) R(ctx, alt, xx, yy, 8, 8);
        if (hash(xx, yy) % 7 === 0) R(ctx, 'rgba(255,255,255,0.05)', xx + 3, yy + 3, 2, 2);
      }
    }
  } else {
    for (let yy = y; yy < y + h; yy += 32) {
      for (let xx = x; xx < x + w; xx += 32) {
        if (((xx - x) / 32 + (yy - y) / 32) % 2 === 0) R(ctx, alt, xx, yy, 32, 32);
      }
    }
    for (let yy = y; yy < y + h; yy += 32) R(ctx, 'rgba(0,0,0,0.1)', x, yy, w, 1);
    for (let xx = x; xx < x + w; xx += 32) R(ctx, 'rgba(0,0,0,0.1)', xx, y, 1, h);
  }
}

function drawRoom(ctx: Ctx, r: RoomDef) {
  floorPattern(ctx, r.x, r.y, r.w, r.h, r.floor, r.base, r.alt);
  const dark = '#2a3347';
  const wallC = '#dfe3ee';
  const base = '#aeb5c4';
  const gapL = r.doorX - 28;
  const gapR = r.doorX + 28;

  const band = (x0: number, x1: number) => {
    if (x1 <= x0) return;
    R(ctx, wallC, x0, r.y, x1 - x0, BAND);
    R(ctx, '#eef1f7', x0, r.y + 8, x1 - x0, 3);
    R(ctx, base, x0, r.y + BAND - 7, x1 - x0, 7);
    R(ctx, dark, x0, r.y, x1 - x0, WALL);
  };
  if (r.doorSide === 'top') {
    band(r.x, gapL);
    band(gapR, r.x + r.w);
    R(ctx, '#475569', gapL - 4, r.y, 4, BAND);
    R(ctx, '#475569', gapR, r.y, 4, BAND);
  } else {
    band(r.x, r.x + r.w);
  }
  R(ctx, 'rgba(0,0,0,0.20)', r.x + WALL, r.y + BAND, r.w - WALL * 2, 6);

  // dinding samping
  R(ctx, dark, r.x, r.y, WALL, r.h);
  R(ctx, dark, r.x + r.w - WALL, r.y, WALL, r.h);
  // dinding bawah
  const by = r.y + r.h - WALL;
  if (r.doorSide === 'bottom') {
    R(ctx, dark, r.x, by, gapL - r.x, WALL);
    R(ctx, dark, gapR, by, r.x + r.w - gapR, WALL);
    R(ctx, '#475569', gapL - 4, by, 4, WALL);
    R(ctx, '#475569', gapR, by, 4, WALL);
  } else {
    R(ctx, dark, r.x, by, r.w, WALL);
  }
  // aksen warna ruangan
  R(ctx, r.accent, r.x + WALL, r.y + BAND - 9, r.w - WALL * 2, 2);
}

export function drawBackground(ctx: Ctx): void {
  R(ctx, '#0b1020', 0, 0, WORLD_W, WORLD_H);
  const c = CORRIDOR_RECT;
  floorPattern(ctx, c.x, c.y, c.w, c.h, 'tile', '#aab1bf', '#9ea6b5');
  // garis jalur koridor
  for (let x = c.x + 20; x < c.x + c.w - 20; x += 40) R(ctx, 'rgba(255,255,255,0.22)', x, CORRIDOR_Y - 1, 20, 2);
  R(ctx, 'rgba(0,0,0,0.25)', c.x, c.y, c.w, 3);
  R(ctx, 'rgba(0,0,0,0.25)', c.x, c.y + c.h - 3, c.w, 3);
  // dinding luar koridor
  R(ctx, '#2a3347', c.x - WALL, c.y, WALL, c.h);
  R(ctx, '#2a3347', c.x + c.w, c.y, WALL, c.h);
  for (const r of ROOMS) drawRoom(ctx, r);
}

/* ------------------------------ Monitor ----------------------------- */

export const MONITOR_W = 24;
export const MONITOR_H = 26;
export type MonitorMode = 'off' | 'idle' | 'a' | 'b';

export function drawMonitor(ctx: Ctx, mode: MonitorMode): void {
  R(ctx, '#1f2937', 0, 0, 24, 20);
  const screen = mode === 'off' ? '#0b1220' : mode === 'idle' ? '#1d4ed8' : '#0f172a';
  R(ctx, screen, 2, 2, 20, 15);
  if (mode === 'idle') {
    R(ctx, '#60a5fa', 6, 6, 12, 6);
    R(ctx, '#93c5fd', 8, 8, 4, 2);
  } else if (mode === 'a' || mode === 'b') {
    const off = mode === 'a' ? 0 : 3;
    const colors = ['#22c55e', '#38bdf8', '#f59e0b', '#a78bfa', '#22c55e'];
    for (let i = 0; i < 5; i++) {
      const w = 5 + ((i * 5 + off) % 11);
      R(ctx, colors[i], 4 + (i % 2) * 2, 4 + i * 2.6, w, 1);
    }
  }
  R(ctx, '#374151', 10, 20, 4, 4);
  R(ctx, '#374151', 6, 24, 12, 2);
}

/* ----------------------------- Furnitur ----------------------------- */

const BOOKS = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#e5e7eb'];

export function drawFurniture(ctx: Ctx, type: FurnitureType | 'screen_off', w: number, h: number): void {
  switch (type) {
    case 'desk': {
      R(ctx, '#b98a5a', 0, 0, w, 38);
      R(ctx, '#cf9f6c', 0, 0, w, 3);
      R(ctx, '#a47848', 0, 35, w, 3);
      R(ctx, '#8a5f38', 0, 38, w, 12);
      R(ctx, '#74502f', 0, 48, w, 2);
      R(ctx, '#5f4126', 38, 41, 20, 1);
      R(ctx, '#2a2f3a', 34, 22, 28, 9);
      R(ctx, '#3b4352', 36, 24, 24, 2);
      R(ctx, '#3b4352', 36, 27, 24, 2);
      R(ctx, '#2a2f3a', 68, 24, 6, 8);
      R(ctx, '#f1f5f9', 10, 16, 8, 8);
      R(ctx, '#ef4444', 10, 16, 8, 2);
      R(ctx, '#f8fafc', 76, 8, 12, 14);
      R(ctx, '#cbd5e1', 78, 11, 8, 1);
      R(ctx, '#cbd5e1', 78, 14, 8, 1);
      break;
    }
    case 'chair': {
      R(ctx, '#2f3744', 2, 0, 18, 16);
      R(ctx, '#4b5563', 4, 2, 14, 12);
      R(ctx, '#4b5563', 3, 14, 16, 10);
      R(ctx, '#374151', 3, 22, 16, 2);
      R(ctx, '#111827', 4, 24, 3, 2);
      R(ctx, '#111827', 15, 24, 3, 2);
      break;
    }
    case 'plant': {
      R(ctx, '#7c2d12', 4, 20, 12, 10);
      R(ctx, '#9a3412', 4, 20, 12, 3);
      R(ctx, '#16a34a', 8, 6, 4, 14);
      R(ctx, '#22c55e', 3, 10, 6, 6);
      R(ctx, '#22c55e', 11, 8, 6, 7);
      R(ctx, '#15803d', 5, 3, 5, 6);
      R(ctx, '#4ade80', 10, 2, 5, 5);
      break;
    }
    case 'window': {
      const hw = Math.floor(w / 2);
      const hh = Math.floor((h - 6) / 2);
      R(ctx, '#cbd5e1', 0, 0, w, h);
      R(ctx, '#7dd3fc', 3, 3, w - 6, h - 6);
      R(ctx, '#bae6fd', 3, 3, w - 6, hh);
      R(ctx, '#e2e8f0', hw - 1, 3, 2, h - 6);
      R(ctx, '#e2e8f0', 3, 3 + hh, w - 6, 2);
      R(ctx, 'rgba(255,255,255,0.55)', 6, 6, 8, 3);
      break;
    }
    case 'clock': {
      ctx.fillStyle = '#e5e7eb';
      ctx.beginPath();
      ctx.arc(12, 12, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.stroke();
      R(ctx, '#111827', 11, 5, 2, 8);
      R(ctx, '#111827', 11, 11, 6, 2);
      break;
    }
    case 'whiteboard': {
      R(ctx, '#94a3b8', 0, 0, w, h);
      R(ctx, '#f8fafc', 2, 2, w - 4, h - 4);
      R(ctx, '#ef4444', 8, 8, Math.floor(w * 0.4), 2);
      R(ctx, '#2563eb', 8, 14, Math.floor(w * 0.55), 2);
      R(ctx, '#16a34a', 8, 20, Math.floor(w * 0.3), 2);
      R(ctx, '#64748b', 4, h - 4, w - 8, 2);
      break;
    }
    case 'screen':
    case 'tv': {
      R(ctx, '#0f172a', 0, 0, w, h);
      R(ctx, '#1e3a8a', 2, 2, w - 4, h - 4);
      const hs = [8, 14, 10, 18, 12, 20];
      const n = Math.floor((w - 16) / 12);
      for (let i = 0; i < n; i++) R(ctx, '#38bdf8', 8 + i * 12, h - 6 - hs[i % hs.length], 6, hs[i % hs.length]);
      break;
    }
    case 'screen_off': {
      R(ctx, '#0f172a', 0, 0, w, h);
      R(ctx, '#111827', 2, 2, w - 4, h - 4);
      R(ctx, 'rgba(255,255,255,0.06)', 4, 4, Math.floor(w / 3), 4);
      break;
    }
    case 'bookshelf': {
      R(ctx, '#5b3f26', 0, 0, w, h);
      R(ctx, '#3b2a1a', 2, 2, w - 4, h - 4);
      const rowH = Math.floor((h - 4) / 3);
      for (let row = 0; row < 3; row++) {
        const top = 2 + row * rowH;
        R(ctx, '#5b3f26', 2, top + rowH - 2, w - 4, 2);
        let bx = 3;
        while (bx < w - 6) {
          const bw = 3 + (hash(bx, row) % 3);
          const bh = rowH - 6 - (hash(row, bx) % 4);
          R(ctx, BOOKS[(bx + row * 7) % BOOKS.length], bx, top + rowH - 2 - bh, bw, bh);
          bx += bw + 1;
        }
      }
      break;
    }
    case 'sofa': {
      R(ctx, '#3730a3', 0, 0, w, 20);
      R(ctx, '#6366f1', 4, 4, w - 8, 14);
      R(ctx, '#4f46e5', 0, 18, w, h - 22);
      const cw = Math.floor((w - 16) / 2);
      R(ctx, '#6366f1', 4, 20, cw, h - 28);
      R(ctx, '#6366f1', 8 + cw, 20, cw, h - 28);
      R(ctx, '#3730a3', 0, 14, 8, h - 18);
      R(ctx, '#3730a3', w - 8, 14, 8, h - 18);
      R(ctx, '#1e1b4b', 4, h - 4, 6, 4);
      R(ctx, '#1e1b4b', w - 10, h - 4, 6, 4);
      break;
    }
    case 'coffee_table': {
      R(ctx, '#6b4423', 0, 0, w, h - 6);
      R(ctx, '#8b5a2b', 2, 2, w - 4, h - 12);
      R(ctx, '#4a2f17', 4, h - 6, 4, 6);
      R(ctx, '#4a2f17', w - 8, h - 6, 4, 6);
      R(ctx, '#f1f5f9', 10, 6, 7, 6);
      break;
    }
    case 'rug': {
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 2;
      ctx.strokeRect(3, 3, w - 6, h - 6);
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.strokeRect(9, 9, w - 18, h - 18);
      break;
    }
    case 'cabinet': {
      R(ctx, '#6b7280', 0, 0, w, h);
      for (let i = 0; i < 3; i++) {
        R(ctx, '#9ca3af', 2, 2 + i * 16, w - 4, 14);
        R(ctx, '#374151', Math.floor(w / 2) - 3, 8 + i * 16, 6, 2);
      }
      break;
    }
    case 'server_rack': {
      R(ctx, '#111827', 0, 0, w, h);
      for (let i = 0; i < 6; i++) {
        R(ctx, '#1f2937', 3, 4 + i * 10, w - 6, 8);
        R(ctx, i % 3 === 0 ? '#ef4444' : '#22c55e', w - 8, 6 + i * 10, 2, 2);
        R(ctx, '#374151', 5, 7 + i * 10, 10, 1);
      }
      break;
    }
    case 'water_cooler': {
      R(ctx, '#7dd3fc', 4, 0, 12, 14);
      R(ctx, '#bae6fd', 6, 2, 3, 8);
      R(ctx, '#e5e7eb', 2, 14, 16, 24);
      R(ctx, '#3b82f6', 6, 20, 3, 3);
      R(ctx, '#ef4444', 11, 20, 3, 3);
      R(ctx, '#9ca3af', 2, 34, 16, 4);
      break;
    }
    case 'coffee_machine': {
      R(ctx, '#1f2937', 0, 0, w, h);
      R(ctx, '#374151', 0, 0, w, 6);
      R(ctx, '#ef4444', 16, 10, 3, 3);
      R(ctx, '#0b1220', 5, 12, 10, 10);
      R(ctx, '#f8fafc', 8, 18, 5, 4);
      break;
    }
    case 'pantry_counter': {
      R(ctx, '#e5e7eb', 0, 0, w, h - 8);
      R(ctx, '#9ca3af', 0, h - 8, w, 8);
      R(ctx, '#1f2937', 4, 40, 30, 22);
      R(ctx, '#374151', 7, 43, 16, 16);
      R(ctx, '#22c55e', 27, 46, 3, 3);
      R(ctx, '#94a3b8', 6, 80, 26, 32);
      R(ctx, '#cbd5e1', 9, 83, 20, 26);
      R(ctx, '#475569', 17, 74, 4, 6);
      break;
    }
    case 'fridge': {
      R(ctx, '#e5e7eb', 0, 0, w, h);
      R(ctx, '#cbd5e1', 0, 22, w, 2);
      R(ctx, '#6b7280', w - 8, 6, 2, 10);
      R(ctx, '#6b7280', w - 8, 30, 2, 14);
      R(ctx, '#9ca3af', 0, h - 4, w, 4);
      break;
    }
    case 'reception_desk': {
      R(ctx, '#e5e7eb', 0, 0, w, 36);
      R(ctx, '#d1d5db', 0, 34, w, 2);
      R(ctx, '#334155', 0, 36, w, h - 36);
      R(ctx, '#6366f1', Math.floor(w / 2) - 30, 42, 60, 6);
      R(ctx, '#c7d2fe', Math.floor(w / 2) - 26, 44, 4, 2);
      R(ctx, '#1f2937', 20, 6, 24, 16);
      R(ctx, '#0f172a', 22, 8, 20, 12);
      R(ctx, '#f59e0b', w - 40, 14, 8, 6);
      break;
    }
    case 'meeting_table': {
      R(ctx, '#a16a3a', 0, 0, w, h - 8);
      R(ctx, '#b97b45', 4, 4, w - 8, h - 20);
      R(ctx, '#6b4423', 0, h - 8, w, 8);
      for (let i = 0; i < 4; i++) {
        R(ctx, '#1f2937', 22 + i * 40, 18, 16, 10);
        R(ctx, '#38bdf8', 24 + i * 40, 20, 12, 6);
      }
      R(ctx, '#f8fafc', Math.floor(w / 2) - 6, 36, 12, 8);
      break;
    }
  }
}

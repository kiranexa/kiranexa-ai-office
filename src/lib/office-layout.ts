import type { Direction, Point, RoomId } from '@/types';

/* ------------------------------------------------------------------ *
 * Denah kantor (koordinat dunia, piksel).
 * Baris atas: CEO Office | Development | Marketing (pintu di dinding bawah)
 * Koridor   : y 380 - 500
 * Baris bawah: Reception | Finance | Support | Meeting | Lounge & Pantry
 *              (pintu di dinding atas / "band")
 * ------------------------------------------------------------------ */

export const WORLD_W = 1560;
export const WORLD_H = 940;
export const CORRIDOR_Y = 440;
export const WALL = 8;
export const BAND = 56;

export type FloorKind = 'wood' | 'carpet' | 'tile';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface RoomDef extends Rect {
  id: RoomId;
  name: string;
  doorX: number;
  doorSide: 'bottom' | 'top';
  floor: FloorKind;
  base: string;
  alt: string;
  accent: string;
}

export const ROOMS: RoomDef[] = [
  { id: 'ceo', name: 'CEO Office', x: 40, y: 40, w: 380, h: 340, doorX: 230, doorSide: 'bottom', floor: 'wood', base: '#8a6a4b', alt: '#7d5f43', accent: '#8b5cf6' },
  { id: 'dev', name: 'Development Room', x: 420, y: 40, w: 520, h: 340, doorX: 680, doorSide: 'bottom', floor: 'carpet', base: '#2b3a55', alt: '#2f4060', accent: '#06b6d4' },
  { id: 'marketing', name: 'Marketing Room', x: 940, y: 40, w: 580, h: 340, doorX: 1230, doorSide: 'bottom', floor: 'carpet', base: '#4b3a63', alt: '#54416e', accent: '#f59e0b' },
  { id: 'reception', name: 'Reception', x: 40, y: 500, w: 300, h: 400, doorX: 190, doorSide: 'top', floor: 'tile', base: '#c9ced8', alt: '#bcc2cf', accent: '#94a3b8' },
  { id: 'finance', name: 'Finance Room', x: 340, y: 500, w: 280, h: 400, doorX: 480, doorSide: 'top', floor: 'carpet', base: '#35504a', alt: '#3a5a52', accent: '#22c55e' },
  { id: 'support', name: 'Customer Support', x: 620, y: 500, w: 300, h: 400, doorX: 770, doorSide: 'top', floor: 'carpet', base: '#2f4f66', alt: '#345870', accent: '#ec4899' },
  { id: 'meeting', name: 'Meeting Room', x: 920, y: 500, w: 320, h: 400, doorX: 1080, doorSide: 'top', floor: 'wood', base: '#9a7550', alt: '#8c6a49', accent: '#a78bfa' },
  { id: 'lounge', name: 'Lounge & Pantry', x: 1240, y: 500, w: 280, h: 400, doorX: 1380, doorSide: 'top', floor: 'wood', base: '#b08d63', alt: '#a58259', accent: '#fb923c' },
];

export const ROOM_BY_ID = Object.fromEntries(ROOMS.map((r) => [r.id, r])) as Record<RoomId, RoomDef>;

export const CORRIDOR_RECT: Rect = { x: 40, y: 380, w: 1480, h: 120 };

/** Titik tepat di dalam pintu ruangan. */
export function doorIn(id: RoomId): Point {
  const r = ROOM_BY_ID[id];
  return r.doorSide === 'bottom' ? { x: r.doorX, y: r.y + r.h - 30 } : { x: r.doorX, y: r.y + BAND + 24 };
}

/** Titik di koridor tepat di depan pintu ruangan. */
export function corridorPoint(id: RoomId): Point {
  return { x: ROOM_BY_ID[id].doorX, y: CORRIDOR_Y };
}

/* ------------------------------ Tujuan ------------------------------ */

export interface Destination {
  room: RoomId;
  /** Titik antara setelah pintu ruangan menuju titik akhir. */
  waypoints: Point[];
  final: Point;
  facing: Direction;
  seated: boolean;
}

/* --------------------------- Workstation ---------------------------- */

interface SeatDef {
  employeeId: string;
  room: RoomId;
  x: number;
  y: number;
  approach: 'south' | 'west';
}

const SEATS: SeatDef[] = [
  { employeeId: 'alex', room: 'ceo', x: 170, y: 246, approach: 'south' },
  { employeeId: 'olivia', room: 'ceo', x: 330, y: 246, approach: 'south' },
  { employeeId: 'ethan', room: 'dev', x: 540, y: 250, approach: 'south' },
  { employeeId: 'sophia', room: 'dev', x: 680, y: 250, approach: 'south' },
  { employeeId: 'noah', room: 'dev', x: 820, y: 250, approach: 'south' },
  { employeeId: 'isabella', room: 'marketing', x: 1070, y: 250, approach: 'south' },
  { employeeId: 'lucas', room: 'marketing', x: 1230, y: 250, approach: 'south' },
  { employeeId: 'emma', room: 'marketing', x: 1390, y: 250, approach: 'south' },
  { employeeId: 'james', room: 'finance', x: 480, y: 760, approach: 'west' },
  { employeeId: 'amelia', room: 'support', x: 770, y: 760, approach: 'west' },
];

export interface Workstation {
  employeeId: string;
  room: RoomId;
  seat: Point;
  desk: Rect;
  monitor: Point;
  approach: 'south' | 'west';
}

export const DESK_W = 96;
export const DESK_H = 50;

export const WORKSTATIONS: Workstation[] = SEATS.map((s) => ({
  employeeId: s.employeeId,
  room: s.room,
  seat: { x: s.x, y: s.y },
  desk: { x: s.x - 48, y: s.y - 72, w: DESK_W, h: DESK_H },
  monitor: { x: s.x - 12, y: s.y - 74 },
  approach: s.approach,
}));

export function workstationDest(employeeId: string): Destination {
  const ws = WORKSTATIONS.find((w) => w.employeeId === employeeId) ?? WORKSTATIONS[0];
  const door = doorIn(ws.room);
  const waypoints: Point[] =
    ws.approach === 'south'
      ? [{ x: ws.seat.x, y: door.y }]
      : [
          { x: ws.seat.x - 70, y: door.y },
          { x: ws.seat.x - 70, y: ws.seat.y },
        ];
  return { room: ws.room, waypoints, final: { ...ws.seat }, facing: 'up', seated: true };
}

/* ------------------------------ Slot -------------------------------- */

function buildMeetingSlots(): Destination[] {
  const xs = [1020, 1060, 1100, 1140];
  const slots: Destination[] = [];
  for (const x of xs) {
    slots.push({ room: 'meeting', waypoints: [{ x, y: 610 }], final: { x, y: 672 }, facing: 'down', seated: true });
  }
  for (const x of xs) {
    slots.push({
      room: 'meeting',
      waypoints: [
        { x: 948, y: 610 },
        { x: 948, y: 810 },
        { x, y: 810 },
      ],
      final: { x, y: 770 },
      facing: 'up',
      seated: true,
    });
  }
  slots.push({
    room: 'meeting',
    waypoints: [
      { x: 948, y: 610 },
      { x: 948, y: 716 },
    ],
    final: { x: 958, y: 716 },
    facing: 'right',
    seated: true,
  });
  slots.push({
    room: 'meeting',
    waypoints: [
      { x: 1212, y: 610 },
      { x: 1212, y: 716 },
    ],
    final: { x: 1202, y: 716 },
    facing: 'left',
    seated: true,
  });
  return slots;
}

export const MEETING_SLOTS: Destination[] = buildMeetingSlots();

const standing = (room: RoomId, x: number, y: number): Destination => ({
  room,
  waypoints: [],
  final: { x, y },
  facing: 'down',
  seated: false,
});


export const PANTRY_SLOTS: Destination[] = [
  standing('lounge', 1440, 626),
  standing('lounge', 1440, 690),
  standing('lounge', 1412, 658),
  standing('lounge', 1448, 725),
];

export const LOUNGE_SLOTS: Destination[] = [
  standing('lounge', 1290, 806),
  standing('lounge', 1332, 806),
  standing('lounge', 1428, 822),
  standing('lounge', 1310, 868),
  standing('lounge', 1375, 760),
];

export const RECEPTION_SLOTS: Destination[] = [
  standing('reception', 150, 700),
  standing('reception', 230, 700),
  standing('reception', 120, 865),
  standing('reception', 260, 865),
];

export const ROAM_SLOTS_BY_ROOM: Record<RoomId, Destination[]> = {
  ceo: [
    standing('ceo', 110, 175),
    standing('ceo', 280, 175),
    standing('ceo', 120, 325),
    standing('ceo', 340, 315),
  ],
  dev: [
    standing('dev', 540, 165),
    standing('dev', 680, 165),
    standing('dev', 820, 165),
    standing('dev', 480, 320),
    standing('dev', 860, 320),
  ],
  marketing: [
    standing('marketing', 1070, 165),
    standing('marketing', 1230, 165),
    standing('marketing', 1390, 165),
    standing('marketing', 1020, 320),
    standing('marketing', 1430, 320),
  ],
  finance: [
    standing('finance', 410, 625),
    standing('finance', 540, 625),
    standing('finance', 420, 845),
    standing('finance', 545, 845),
  ],
  support: [
    standing('support', 690, 625),
    standing('support', 830, 625),
    standing('support', 690, 845),
    standing('support', 830, 845),
  ],
  meeting: [
    standing('meeting', 975, 625),
    standing('meeting', 1185, 625),
    standing('meeting', 975, 845),
    standing('meeting', 1185, 845),
  ],
  lounge: [...PANTRY_SLOTS, ...LOUNGE_SLOTS],
  reception: RECEPTION_SLOTS,
};

/* ----------------------------- Furnitur ----------------------------- */

export type FurnitureType =
  | 'desk'
  | 'chair'
  | 'plant'
  | 'window'
  | 'clock'
  | 'whiteboard'
  | 'screen'
  | 'tv'
  | 'bookshelf'
  | 'sofa'
  | 'coffee_table'
  | 'rug'
  | 'cabinet'
  | 'server_rack'
  | 'water_cooler'
  | 'coffee_machine'
  | 'pantry_counter'
  | 'fridge'
  | 'reception_desk'
  | 'meeting_table';

export interface FurnitureItem {
  type: FurnitureType;
  x: number;
  y: number;
  w: number;
  h: number;
  depth?: number;
  tag?: 'meeting_screen';
}

export function furnitureKey(f: Pick<FurnitureItem, 'type' | 'w' | 'h'>): string {
  return `f_${f.type}_${f.w}x${f.h}`;
}

const WALL_TYPES = new Set<FurnitureType>(['window', 'clock', 'whiteboard', 'screen', 'tv']);

export function furnitureDepth(f: FurnitureItem): number {
  if (f.depth !== undefined) return f.depth;
  if (WALL_TYPES.has(f.type)) return -4;
  if (f.type === 'rug') return -5;
  return f.y + f.h;
}

function buildFurniture(): FurnitureItem[] {
  const items: FurnitureItem[] = [];
  const add = (type: FurnitureType, x: number, y: number, w: number, h: number, extra: Partial<FurnitureItem> = {}) => {
    items.push({ type, x, y, w, h, ...extra });
  };
  const wall = (room: RoomId, type: FurnitureType, dx: number, w: number, h: number, extra: Partial<FurnitureItem> = {}) => {
    const r = ROOM_BY_ID[room];
    add(type, r.x + dx, r.y + 14, w, h, extra);
  };

  /* Dekorasi dinding */
  wall('ceo', 'window', 32, 56, 34);
  wall('ceo', 'whiteboard', 100, 64, 34);
  wall('ceo', 'clock', 192, 24, 24);
  wall('ceo', 'window', 300, 56, 34);

  wall('dev', 'window', 28, 56, 34);
  wall('dev', 'whiteboard', 120, 100, 34);
  wall('dev', 'clock', 232, 24, 24);
  wall('dev', 'screen', 280, 100, 36);
  wall('dev', 'window', 440, 56, 34);

  wall('marketing', 'window', 30, 56, 34);
  wall('marketing', 'whiteboard', 150, 100, 34);
  wall('marketing', 'clock', 274, 24, 24);
  wall('marketing', 'screen', 320, 90, 36);
  wall('marketing', 'window', 510, 56, 34);

  wall('reception', 'window', 20, 56, 34);
  wall('reception', 'clock', 90, 24, 24);
  wall('reception', 'window', 210, 56, 34);

  wall('finance', 'window', 20, 56, 34);
  wall('finance', 'clock', 80, 24, 24);
  wall('finance', 'window', 190, 56, 34);

  wall('support', 'window', 20, 56, 34);
  wall('support', 'clock', 90, 24, 24);
  wall('support', 'screen', 190, 90, 36);

  wall('meeting', 'window', 20, 56, 34);
  wall('meeting', 'clock', 90, 24, 24);
  wall('meeting', 'screen', 200, 100, 36, { tag: 'meeting_screen' });

  wall('lounge', 'tv', 20, 72, 36);
  wall('lounge', 'clock', 180, 24, 24);
  wall('lounge', 'window', 212, 52, 34);

  /* Karpet */
  add('rug', 96, 150, 150, 130);
  add('rug', 500, 170, 360, 150);
  add('rug', 1030, 170, 400, 150);
  add('rug', 400, 660, 160, 130);
  add('rug', 680, 660, 180, 130);
  add('rug', 70, 740, 220, 140);
  add('rug', 960, 640, 240, 190);
  add('rug', 1250, 740, 150, 150);

  /* CEO Office */
  add('bookshelf', 56, 104, 36, 60);
  add('sofa', 64, 290, 84, 44);
  add('plant', 384, 310, 20, 30);

  /* Development */
  add('server_rack', 888, 104, 32, 64);
  add('plant', 436, 316, 20, 30);
  add('plant', 904, 316, 20, 30);

  /* Marketing */
  add('bookshelf', 1476, 104, 36, 60);
  add('plant', 956, 316, 20, 30);
  add('plant', 1484, 316, 20, 30);

  /* Finance */
  add('cabinet', 356, 600, 32, 52);
  add('cabinet', 580, 600, 32, 52);
  add('plant', 580, 840, 20, 30);

  /* Support */
  add('bookshelf', 880, 590, 32, 60);
  add('plant', 880, 840, 20, 30);

  /* Reception */
  add('reception_desk', 90, 684, 200, 56);
  add('sofa', 60, 800, 100, 48);
  add('coffee_table', 180, 812, 60, 28);
  add('plant', 290, 800, 20, 30);
  add('plant', 296, 580, 20, 30);

  /* Meeting */
  add('meeting_table', 990, 664, 180, 72);
  add('plant', 936, 850, 20, 30);
  add('plant', 1204, 850, 20, 30);

  /* Lounge & Pantry */
  add('pantry_counter', 1470, 580, 42, 150);
  add('coffee_machine', 1476, 586, 22, 28, { depth: 731 });
  add('fridge', 1476, 740, 34, 60);
  add('water_cooler', 1256, 590, 20, 38);
  add('sofa', 1256, 764, 100, 48, { depth: 788 });
  add('coffee_table', 1270, 836, 60, 28);
  add('plant', 1250, 860, 20, 30);

  /* Koridor */
  add('plant', 56, 388, 20, 30);
  add('plant', 1480, 388, 20, 30);
  add('plant', 56, 462, 20, 30);
  add('plant', 1480, 462, 20, 30);

  /* Meja kerja + kursi */
  for (const ws of WORKSTATIONS) {
    add('desk', ws.desk.x, ws.desk.y, ws.desk.w, ws.desk.h);
    add('chair', ws.seat.x - 11, ws.seat.y - 38, 22, 26, { depth: ws.seat.y - 1 });
  }
  for (const slot of MEETING_SLOTS) {
    add('chair', slot.final.x - 11, slot.final.y - 38, 22, 26, { depth: slot.final.y - 1 });
  }

  return items;
}

export const FURNITURE: FurnitureItem[] = buildFurniture();

import type { Direction, EmployeeStatus, LogKind, Point, RoomId, Task } from '@/types';
import { DEPARTMENTS } from './departments';
import { EMPLOYEE_PROFILES, PROFILE_BY_ID } from './employees';
import {
  LOUNGE_SLOTS,
  MEETING_SLOTS,
  PANTRY_SLOTS,
  RECEPTION_SLOTS,
  ROAM_SLOTS_BY_ROOM,
  corridorPoint,
  doorIn,
  workstationDest,
  type Destination,
} from './office-layout';
import { pickQueued } from './tasks';
import { clamp, pick, rand, shortText } from './utils';

/* ------------------------------------------------------------------ *
 * Simulation engine - SATU clock terpusat, operasional 24/7 lintas tab
 * tanpa batas jam kerja, dan roaming bebas di berbagai ruangan.
 * ------------------------------------------------------------------ */

const WALK_SPEED = 98; // piksel dunia per detik-simulasi
const THINK_MS = 2200;
const CELEBRATE_MS = 3000;
const COFFEE_MS = 5500;
const MEETING_WALK_BUFFER_MS = 16000;

export type GoalKind = 'desk' | 'task' | 'coffee' | 'lounge' | 'reception' | 'roam' | 'meeting';

export interface Bubble {
  text: string;
  ttl: number;
}

export interface EmpRuntime {
  id: string;
  x: number;
  y: number;
  dir: Direction;
  room: RoomId;
  /** Titik untuk kembali ke pintu ruangan saat ini (urutan jalan). */
  exit: Point[];
  path: Point[];
  goal: GoalKind;
  dest: Destination | null;
  slotKey: string | null;
  status: EmployeeStatus;
  seated: boolean;
  timer: number;
  taskId: string | null;
  taskTitle: string;
  taskElapsed: number;
  taskDuration: number;
  halfShown: boolean;
  bubble: Bubble | null;
  workMs: number;
  totalMs: number;
  seed: number;
}

export type SimEvent =
  | { type: 'log'; empId: string | null; text: string; kind: LogKind }
  | { type: 'task_start'; taskId: string; empId: string }
  | { type: 'task_done'; taskId: string; empId: string };

export interface ActiveMeeting {
  title: string;
  participants: Set<string>;
  endsAt: number;
}

export interface EngineStats {
  workMs: number;
  totalMs: number;
}

const THOUGHTS = ['Hmm, ide baru...', 'Cek antrean 24/7', 'Menyusun rencana', 'Review catatan', 'Mikir sebentar...'];
const CHATTER = ['Update progres?', 'Ada blocker?', 'Setuju, lanjut.', 'Catat ya.', 'Target sprint ini?', 'Siap dieksekusi!'];
const ALL_ROOMS: RoomId[] = ['ceo', 'dev', 'marketing', 'finance', 'support', 'meeting', 'lounge', 'reception'];

const logEvent = (empId: string | null, text: string, kind: LogKind): SimEvent => ({ type: 'log', empId, text, kind });

function dirOf(dx: number, dy: number): Direction {
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'right' : 'left';
  return dy > 0 ? 'down' : 'up';
}

export class SimulationEngine {
  simTime = 0;
  meeting: ActiveMeeting | null = null;
  readonly runtimes = new Map<string, EmpRuntime>();
  readonly list: EmpRuntime[] = [];

  private nextMeetingAt = 35000;
  private slotOwners = new Map<string, string>();
  private tasksRef: Task[] = [];

  constructor() {
    this.reset();
  }

  /* ------------------------------ Setup ------------------------------ */

  reset(stats: Record<string, EngineStats> = {}): void {
    this.simTime = 0;
    this.meeting = null;
    this.nextMeetingAt = 35000;
    this.slotOwners.clear();
    this.runtimes.clear();
    this.list.length = 0;
    this.tasksRef = [];
    EMPLOYEE_PROFILES.forEach((p, i) => {
      const dest = workstationDest(p.id);
      const rt: EmpRuntime = {
        id: p.id,
        x: dest.final.x,
        y: dest.final.y,
        dir: 'up',
        room: dest.room,
        exit: [...dest.waypoints].reverse(),
        path: [],
        goal: 'desk',
        dest,
        slotKey: null,
        status: 'idle',
        seated: true,
        timer: rand(1200, 6000),
        taskId: null,
        taskTitle: '',
        taskElapsed: 0,
        taskDuration: 0,
        halfShown: false,
        bubble: null,
        workMs: stats[p.id]?.workMs ?? 0,
        totalMs: stats[p.id]?.totalMs ?? 0,
        seed: i * 0.37,
      };
      this.runtimes.set(p.id, rt);
      this.list.push(rt);
    });
  }

  getRuntime(id: string): EmpRuntime | undefined {
    return this.runtimes.get(id);
  }

  findByTask(taskId: string): EmpRuntime | undefined {
    return this.list.find((r) => r.taskId === taskId);
  }

  getStats(): Record<string, EngineStats> {
    const out: Record<string, EngineStats> = {};
    for (const rt of this.list) out[rt.id] = { workMs: rt.workMs, totalMs: rt.totalMs };
    return out;
  }

  productivityOf(id: string): number {
    const rt = this.runtimes.get(id);
    const base = PROFILE_BY_ID[id]?.baseProductivity ?? 80;
    const util = rt && rt.totalMs > 0 ? rt.workMs / rt.totalMs : 0;
    return clamp(Math.round(base * 0.7 + Math.min(1, util * 1.6) * 30), 0, 100);
  }

  /* ----------------------------- Main step ---------------------------- */

  step(dt: number, tasks: Task[]): SimEvent[] {
    const events: SimEvent[] = [];
    this.tasksRef = tasks;
    this.simTime += dt;

    if (this.meeting && this.simTime >= this.meeting.endsAt) {
      events.push(logEvent(null, `Meeting "${this.meeting.title}" selesai`, 'meeting'));
      this.meeting = null;
    }
    this.maybeScheduleMeeting(events);

    const hasQueued = tasks.some((t) => t.status === 'queued');
    for (const rt of this.list) this.stepEmployee(rt, dt, hasQueued, events);
    return events;
  }

  private stepEmployee(rt: EmpRuntime, dt: number, hasQueued: boolean, events: SimEvent[]): void {
    rt.totalMs += dt;
    if (rt.bubble) {
      rt.bubble.ttl -= dt;
      if (rt.bubble.ttl <= 0) rt.bubble = null;
    }
    if (rt.status === 'working' || (rt.status === 'thinking' && rt.taskId)) rt.workMs += dt;

    // Operasional 24/7: selalu ambil tugas antrean bila tersedia
    if (
      hasQueued &&
      !rt.taskId &&
      rt.path.length === 0 &&
      (rt.status === 'idle' || rt.status === 'coffee_break') &&
      !this.isParticipant(rt)
    ) {
      const next = pickQueued(this.tasksRef, rt.id);
      if (next) this.beginTask(rt, next, events);
    }

    if (rt.path.length > 0) {
      this.move(rt, dt, events);
      return;
    }

    switch (rt.status) {
      case 'working': {
        rt.taskElapsed += dt;
        if (!rt.halfShown && rt.taskElapsed >= rt.taskDuration / 2) {
          rt.halfShown = true;
          rt.bubble = { text: 'Setengah jalan!', ttl: 2500 };
        }
        if (rt.taskElapsed >= rt.taskDuration) this.finishTask(rt, events);
        break;
      }
      case 'thinking':
      case 'celebrating':
      case 'idle':
      case 'coffee_break': {
        rt.timer -= dt;
        if (rt.timer <= 0) this.decide(rt, events);
        break;
      }
      case 'meeting': {
        if (!this.meeting || !this.meeting.participants.has(rt.id)) {
          this.decide(rt, events);
          break;
        }
        rt.timer -= dt;
        if (rt.timer <= 0) {
          if (!rt.bubble) rt.bubble = { text: pick(CHATTER), ttl: 2600 };
          rt.timer = rand(4000, 9000);
        }
        break;
      }
      case 'walking': {
        rt.status = 'idle';
        rt.timer = 1000;
        break;
      }
    }
  }

  /* ----------------------------- Movement ----------------------------- */

  private move(rt: EmpRuntime, dt: number, events: SimEvent[]): void {
    let remaining = (WALK_SPEED * dt) / 1000;
    while (remaining > 0 && rt.path.length > 0) {
      const target = rt.path[0];
      const dx = target.x - rt.x;
      const dy = target.y - rt.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= remaining) {
        rt.x = target.x;
        rt.y = target.y;
        remaining -= dist;
        rt.path.shift();
        if (dist > 0.01) rt.dir = dirOf(dx, dy);
      } else {
        rt.x += (dx / dist) * remaining;
        rt.y += (dy / dist) * remaining;
        rt.dir = dirOf(dx, dy);
        remaining = 0;
      }
    }
    rt.status = 'walking';
    rt.seated = false;
    if (rt.path.length === 0) this.arrive(rt, events);
  }

  private goTo(rt: EmpRuntime, goal: GoalKind, dest: Destination, events: SimEvent[]): void {
    rt.goal = goal;
    rt.dest = dest;
    const here = Math.hypot(rt.x - dest.final.x, rt.y - dest.final.y);
    if (here < 1.5 && rt.room === dest.room) {
      rt.path = [];
      this.arrive(rt, events);
      return;
    }
    const pts: Point[] = [...rt.exit, doorIn(rt.room)];
    if (rt.room !== dest.room) {
      pts.push(corridorPoint(rt.room), corridorPoint(dest.room), doorIn(dest.room));
    }
    pts.push(...dest.waypoints, dest.final);
    rt.path = pts;
    rt.status = 'walking';
    rt.seated = false;
  }

  private arrive(rt: EmpRuntime, events: SimEvent[]): void {
    const dest = rt.dest;
    if (!dest) {
      rt.status = 'idle';
      rt.timer = 2500;
      return;
    }
    rt.x = dest.final.x;
    rt.y = dest.final.y;
    rt.room = dest.room;
    rt.exit = [...dest.waypoints].reverse();
    rt.dir = dest.facing;
    rt.seated = dest.seated;
    rt.path = [];

    switch (rt.goal) {
      case 'desk':
        rt.status = 'idle';
        rt.timer = rand(5000, 10000);
        break;
      case 'task':
        if (rt.taskId) {
          rt.status = 'working';
          rt.bubble = { text: `Mengerjakan: ${shortText(rt.taskTitle)}`, ttl: 3500 };
        } else {
          rt.status = 'idle';
          rt.timer = rand(4000, 8000);
        }
        break;
      case 'coffee':
        rt.status = 'coffee_break';
        rt.timer = COFFEE_MS;
        rt.bubble = { text: 'Mampir pantry & kopi', ttl: 3000 };
        events.push(logEvent(rt.id, 'beraktivitas di Pantry & Lounge', 'break'));
        break;
      case 'lounge':
        rt.status = 'idle';
        rt.timer = rand(5000, 9000);
        rt.bubble = { text: 'Santai di lounge', ttl: 3000 };
        break;
      case 'reception':
        rt.status = 'idle';
        rt.timer = rand(5000, 9000);
        rt.bubble = { text: 'Standby di Reception', ttl: 3000 };
        break;
      case 'roam':
        rt.status = 'idle';
        rt.timer = rand(4500, 8500);
        rt.bubble = { text: `Keliling ke ${dest.room.toUpperCase()}`, ttl: 2800 };
        break;
      case 'meeting':
        rt.status = 'meeting';
        rt.timer = rand(2500, 5000);
        break;
    }

    if (this.meetingFor(rt)) this.decide(rt, events);
  }

  /* ---------------------------- Decisions ---------------------------- */

  private isParticipant(rt: EmpRuntime): boolean {
    return !!this.meeting && this.meeting.participants.has(rt.id);
  }

  private meetingFor(rt: EmpRuntime): boolean {
    return this.isParticipant(rt) && rt.goal !== 'meeting';
  }

  private decide(rt: EmpRuntime, events: SimEvent[]): void {
    if (this.meetingFor(rt)) {
      this.goMeeting(rt, events);
      return;
    }
    if (rt.taskId) {
      this.goToWork(rt, events);
      return;
    }
    const next = pickQueued(this.tasksRef, rt.id);
    if (next) {
      this.beginTask(rt, next, events);
      return;
    }
    this.ambient(rt, events);
  }

  private atDesk(rt: EmpRuntime): boolean {
    return rt.seated && rt.dir === 'up' && rt.path.length === 0 && (rt.goal === 'desk' || rt.goal === 'task');
  }

  private ambient(rt: EmpRuntime, events: SimEvent[]): void {
    const r = Math.random();
    const canReception = rt.id === 'olivia' || rt.id === 'amelia';
    if (r < 0.24) return this.goSlot(rt, 'coffee', 'pantry', PANTRY_SLOTS, events);
    if (r < 0.42) return this.goSlot(rt, 'lounge', 'lounge', LOUNGE_SLOTS, events);
    if (r < 0.56 && canReception) return this.goSlot(rt, 'reception', 'reception', RECEPTION_SLOTS, events);
    if (r < 0.82) {
      const targetRoom = pick(ALL_ROOMS);
      const roomSlots = ROAM_SLOTS_BY_ROOM[targetRoom];
      if (roomSlots && roomSlots.length > 0) {
        return this.goSlot(rt, 'roam', `roam:${targetRoom}`, roomSlots, events);
      }
    }
    if (r < 0.9 && this.atDesk(rt)) {
      rt.status = 'thinking';
      rt.timer = 3500;
      rt.bubble = { text: pick(THOUGHTS), ttl: 3200 };
      return;
    }
    this.release(rt);
    this.goTo(rt, 'desk', workstationDest(rt.id), events);
  }

  private goSlot(rt: EmpRuntime, goal: GoalKind, prefix: string, slots: Destination[], events: SimEvent[]): void {
    this.release(rt);
    const idx = this.claim(prefix, slots.length, rt.id);
    if (idx < 0) {
      this.goTo(rt, 'desk', workstationDest(rt.id), events);
      return;
    }
    rt.slotKey = `${prefix}:${idx}`;
    this.goTo(rt, goal, slots[idx], events);
  }

  private goMeeting(rt: EmpRuntime, events: SimEvent[]): void {
    this.release(rt);
    let idx = this.claim('meeting', MEETING_SLOTS.length, rt.id);
    if (idx < 0) idx = 0;
    rt.slotKey = `meeting:${idx}`;
    this.goTo(rt, 'meeting', MEETING_SLOTS[idx], events);
  }

  private goToWork(rt: EmpRuntime, events: SimEvent[]): void {
    if (this.atDesk(rt)) {
      rt.goal = 'task';
      rt.status = 'working';
      rt.bubble = { text: `Mengerjakan: ${shortText(rt.taskTitle)}`, ttl: 3500 };
      return;
    }
    this.release(rt);
    this.goTo(rt, 'task', workstationDest(rt.id), events);
  }

  private claim(prefix: string, count: number, empId: string): number {
    for (let i = 0; i < count; i++) {
      const key = `${prefix}:${i}`;
      const owner = this.slotOwners.get(key);
      if (!owner || owner === empId) {
        this.slotOwners.set(key, empId);
        return i;
      }
    }
    return -1;
  }

  private release(rt: EmpRuntime): void {
    if (rt.slotKey) {
      if (this.slotOwners.get(rt.slotKey) === rt.id) this.slotOwners.delete(rt.slotKey);
      rt.slotKey = null;
    }
  }

  /* ------------------------------ Tasks ------------------------------ */

  private beginTask(rt: EmpRuntime, task: Task, events: SimEvent[]): void {
    rt.taskId = task.id;
    rt.taskTitle = task.title;
    rt.taskElapsed = task.elapsedMs;
    rt.taskDuration = Math.max(task.durationMs, 1000);
    rt.halfShown = rt.taskElapsed >= rt.taskDuration / 2;
    rt.status = 'thinking';
    rt.timer = THINK_MS;
    rt.bubble = { text: `Menganalisis: ${shortText(task.title)}`, ttl: THINK_MS + 500 };
    events.push({ type: 'task_start', taskId: task.id, empId: rt.id });
    events.push(logEvent(rt.id, `mulai mengerjakan tugas "${task.title}"`, 'task'));
  }

  private finishTask(rt: EmpRuntime, events: SimEvent[]): void {
    const id = rt.taskId;
    if (!id) return;
    rt.taskId = null;
    rt.taskElapsed = 0;
    rt.status = 'celebrating';
    rt.timer = CELEBRATE_MS;
    rt.bubble = { text: 'Tugas selesai!', ttl: 2800 };
    events.push({ type: 'task_done', taskId: id, empId: rt.id });
  }

  completeNow(taskId: string): void {
    const rt = this.findByTask(taskId);
    if (!rt) return;
    const canCelebrate = rt.path.length === 0 && (rt.status === 'working' || rt.status === 'thinking');
    rt.taskId = null;
    rt.taskElapsed = 0;
    if (canCelebrate) {
      rt.status = 'celebrating';
      rt.timer = CELEBRATE_MS;
      rt.bubble = { text: 'Tugas selesai!', ttl: 2800 };
    }
  }

  abortTask(taskId: string): void {
    const rt = this.findByTask(taskId);
    if (!rt) return;
    rt.taskId = null;
    rt.taskElapsed = 0;
    rt.bubble = null;
    if (rt.path.length === 0 && (rt.status === 'working' || rt.status === 'thinking')) {
      rt.status = 'idle';
      rt.timer = 0;
    }
  }

  /* ----------------------------- Meetings ----------------------------- */

  private maybeScheduleMeeting(events: SimEvent[]): void {
    if (this.meeting || this.simTime < this.nextMeetingAt) return;
    const groups = DEPARTMENTS.map((d) => ({
      d,
      free: d.members.filter((id) => {
        const rt = this.runtimes.get(id);
        return !!rt && !rt.taskId;
      }),
    })).filter((g) => g.free.length >= 2);
    if (groups.length === 0) {
      this.nextMeetingAt = this.simTime + 20000;
      return;
    }
    const g = pick(groups);
    this.startMeeting(g.free, `Sync Tim ${g.d.name}`, 30000, events);
  }

  private startMeeting(ids: string[], title: string, durationMs: number, events: SimEvent[]): boolean {
    if (this.meeting) return false;
    const valid = ids.filter((id) => this.runtimes.has(id)).slice(0, MEETING_SLOTS.length);
    if (valid.length < 2) return false;
    this.meeting = {
      title,
      participants: new Set(valid),
      endsAt: this.simTime + MEETING_WALK_BUFFER_MS + durationMs,
    };
    this.nextMeetingAt = this.meeting.endsAt + rand(100000, 180000);
    events.push(logEvent(null, `Meeting "${title}" dimulai - ${valid.length} peserta`, 'meeting'));
    for (const id of valid) {
      const rt = this.runtimes.get(id);
      if (!rt) continue;
      if (rt.path.length === 0 && (rt.status === 'idle' || rt.status === 'coffee_break' || rt.status === 'working')) {
        this.decide(rt, events);
      }
    }
    return true;
  }

  callMeeting(ids: string[], title: string, durationMs: number, tasks: Task[]): SimEvent[] | null {
    this.tasksRef = tasks;
    const events: SimEvent[] = [];
    return this.startMeeting(ids, title, durationMs, events) ? events : null;
  }
}

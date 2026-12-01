import type { ActivityEntry, LogEntry, LogKind, Settings, Task, TaskPriority, TaskStatus } from '@/types';
import { EMPLOYEE_IDS } from './employees';

export const STORAGE_KEY = 'kiranexa-ai-office:v1';
export const STORAGE_VERSION = 1;

export const DEFAULT_SETTINGS: Settings = {
  companyName: 'Kiranexa Tech Solution',
  soundEnabled: false,
  theme: 'dark',
  speed: 1,
};

export interface PersistedStats {
  workMs: number;
  totalMs: number;
  tasksCompleted: number;
  activityHistory: ActivityEntry[];
}

export interface PersistedData {
  tasks: Task[];
  logs: LogEntry[];
  settings: Settings;
  stats: Record<string, PersistedStats>;
}

export interface LoadResult extends PersistedData {
  notice: string | null;
}

const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high', 'urgent'];
const STATUSES: TaskStatus[] = ['pending', 'queued', 'in_progress', 'completed'];
const LOG_KINDS: LogKind[] = ['task', 'meeting', 'break', 'system'];
export const MAX_LOGS = 400;
export const MAX_HISTORY = 30;

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
function num(v: unknown, fallback: number, min: number, max: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;
}
function str(v: unknown, fallback: string, max: number): string {
  return typeof v === 'string' ? v.slice(0, max) : fallback;
}

export function sanitizeTask(v: unknown): Task | null {
  if (!isObj(v)) return null;
  const id = str(v.id, '', 80);
  const title = str(v.title, '', 120).trim();
  const assigneeId = str(v.assigneeId, '', 40);
  if (!id || !title || !EMPLOYEE_IDS.includes(assigneeId)) return null;
  const priority = PRIORITIES.includes(v.priority as TaskPriority) ? (v.priority as TaskPriority) : 'medium';
  let status = STATUSES.includes(v.status as TaskStatus) ? (v.status as TaskStatus) : 'pending';
  const durationMs = num(v.durationMs, 30000, 5000, 600000);
  let elapsedMs = num(v.elapsedMs, 0, 0, durationMs);
  if (status === 'in_progress') status = 'queued'; // dilanjutkan otomatis setelah reload
  if (status === 'completed') elapsedMs = durationMs;
  const deadline = typeof v.deadline === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.deadline) ? v.deadline : null;
  const createdAt = num(v.createdAt, Date.now(), 0, 8.64e15);
  return {
    id,
    title,
    description: str(v.description, '', 500),
    assigneeId,
    priority,
    deadline,
    status,
    durationMs,
    elapsedMs,
    createdAt,
    startedAt: typeof v.startedAt === 'number' ? v.startedAt : null,
    completedAt: typeof v.completedAt === 'number' ? v.completedAt : null,
  };
}

function sanitizeLog(v: unknown): LogEntry | null {
  if (!isObj(v)) return null;
  const id = str(v.id, '', 80);
  const text = str(v.text, '', 300);
  if (!id || !text) return null;
  const empId = typeof v.empId === 'string' && EMPLOYEE_IDS.includes(v.empId) ? v.empId : null;
  const kind = LOG_KINDS.includes(v.kind as LogKind) ? (v.kind as LogKind) : 'system';
  return { id, time: num(v.time, Date.now(), 0, 8.64e15), empId, text, kind };
}

function sanitizeHistory(v: unknown): ActivityEntry[] {
  if (!Array.isArray(v)) return [];
  const out: ActivityEntry[] = [];
  for (const e of v) {
    if (!isObj(e)) continue;
    const id = str(e.id, '', 80);
    const text = str(e.text, '', 300);
    if (id && text) out.push({ id, text, time: num(e.time, Date.now(), 0, 8.64e15) });
    if (out.length >= MAX_HISTORY) break;
  }
  return out;
}

export function sanitizeSettings(v: unknown): Settings {
  if (!isObj(v)) return { ...DEFAULT_SETTINGS };
  const speed = v.speed === 2 || v.speed === 4 ? v.speed : 1;
  const name = str(v.companyName, DEFAULT_SETTINGS.companyName, 40).trim();
  return {
    companyName: name || DEFAULT_SETTINGS.companyName,
    soundEnabled: typeof v.soundEnabled === 'boolean' ? v.soundEnabled : DEFAULT_SETTINGS.soundEnabled,
    theme: v.theme === 'light' ? 'light' : 'dark',
    speed,
  };
}

export function loadPersisted(): LoadResult {
  const empty: LoadResult = { tasks: [], logs: [], settings: { ...DEFAULT_SETTINGS }, stats: {}, notice: null };
  if (typeof window === 'undefined') return empty;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return { ...empty, notice: 'LocalStorage tidak dapat diakses. Data tidak akan disimpan.' };
  }
  if (!raw) return empty;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isObj(parsed) || parsed.v !== STORAGE_VERSION) throw new Error('format tidak dikenal');
    const tasks: Task[] = [];
    let dropped = 0;
    if (Array.isArray(parsed.tasks)) {
      for (const t of parsed.tasks) {
        const s = sanitizeTask(t);
        if (s) tasks.push(s);
        else dropped++;
      }
    }
    const logs: LogEntry[] = [];
    if (Array.isArray(parsed.logs)) {
      for (const l of parsed.logs) {
        const s = sanitizeLog(l);
        if (s) logs.push(s);
        if (logs.length >= MAX_LOGS) break;
      }
    }
    const stats: Record<string, PersistedStats> = {};
    if (isObj(parsed.stats)) {
      for (const id of EMPLOYEE_IDS) {
        const s = parsed.stats[id];
        if (!isObj(s)) continue;
        stats[id] = {
          workMs: num(s.workMs, 0, 0, 1e12),
          totalMs: num(s.totalMs, 0, 0, 1e12),
          tasksCompleted: num(s.tasksCompleted, 0, 0, 1e6),
          activityHistory: sanitizeHistory(s.activityHistory),
        };
      }
    }
    return {
      tasks,
      logs,
      settings: sanitizeSettings(parsed.settings),
      stats,
      notice: dropped > 0 ? `${dropped} tugas tersimpan tidak valid dan dilewati.` : null,
    };
  } catch {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* abaikan */
    }
    return { ...empty, notice: 'Data tersimpan rusak sehingga direset ke kondisi awal.' };
  }
}

export function savePersisted(data: PersistedData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: STORAGE_VERSION, ...data }));
  } catch {
    /* kuota penuh / diblokir - abaikan */
  }
}

export function clearPersisted(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* abaikan */
  }
}

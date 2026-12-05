import type { ActivityEntry, LogEntry, LogKind, OwnerSession, Settings, Task, TaskPriority, TaskStatus } from '@/types';
import { EMPLOYEE_IDS } from './employees';
import { EMPLOYEE_SKILL_MD } from './employee-skills';

export const STORAGE_KEY = 'kiranexa-ai-office:v1';
export const CONFIG_BACKUP_KEY = 'kiranexa-ai-office:config-backup';
export const STORAGE_VERSION = 1;
export const DEFAULT_AI_MODEL = 'gemini-3.5-flash-lite';
export const DEFAULT_OWNER_PASSCODE = 'kiranexa-owner';

const ENV_ENDPOINT = (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_AI_ENDPOINT_URL) || '';
const ENV_ANON_KEY = (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_AI_ANON_KEY) || '';

export function buildDefaultEmployeeModels(defaultModel: string = DEFAULT_AI_MODEL): Record<string, string> {
  const out: Record<string, string> = {};
  for (const id of EMPLOYEE_IDS) {
    out[id] = defaultModel;
  }
  return out;
}


export function buildDefaultCustomJobdesks(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const id of EMPLOYEE_IDS) {
    out[id] = EMPLOYEE_SKILL_MD[id] ?? '';
  }
  return out;
}

export const DEFAULT_SETTINGS: Settings = {
  companyName: 'Kiranexa Tech Solution',
  soundEnabled: false,
  theme: 'dark',
  speed: 1,
  aiEndpointUrl: ENV_ENDPOINT,
  aiModel: DEFAULT_AI_MODEL,
  employeeModels: buildDefaultEmployeeModels(DEFAULT_AI_MODEL),
  liveAiMeeting: true,
  aiAccessToken: ENV_ANON_KEY,
  ownerPasscode: DEFAULT_OWNER_PASSCODE,
  customJobdesks: buildDefaultCustomJobdesks(),
};

export const DEFAULT_OWNER_SESSION: OwnerSession = {
  authenticated: false,
  label: '',
  method: null,
  loginAt: null,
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
  ownerSession?: OwnerSession;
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
  if (status === 'in_progress') status = 'queued';
  if (status === 'completed') elapsedMs = durationMs;
  const deadline = typeof v.deadline === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.deadline) ? v.deadline : null;
  const createdAt = num(v.createdAt, Date.now(), 0, 8.64e15);
  const customJobdesks = buildDefaultCustomJobdesks();
  if (isObj(v.customJobdesks)) {
    for (const id of EMPLOYEE_IDS) {
      const jd = str(v.customJobdesks[id], '', 4000);
      if (jd.trim()) customJobdesks[id] = jd;
    }
  }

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
  const customJobdesks = buildDefaultCustomJobdesks();
  if (isObj(v.customJobdesks)) {
    for (const id of EMPLOYEE_IDS) {
      const jd = str(v.customJobdesks[id], '', 4000);
      if (jd.trim()) customJobdesks[id] = jd;
    }
  }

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
  if (!isObj(v)) return { ...DEFAULT_SETTINGS, employeeModels: buildDefaultEmployeeModels(), customJobdesks: buildDefaultCustomJobdesks() };
  const speed = v.speed === 2 || v.speed === 4 ? v.speed : 1;
  const name = str(v.companyName, DEFAULT_SETTINGS.companyName, 40).trim();
  const aiEndpointUrl = str(v.aiEndpointUrl, ENV_ENDPOINT, 240).trim() || ENV_ENDPOINT;
  const aiModel = str(v.aiModel, DEFAULT_SETTINGS.aiModel, 80).trim() || DEFAULT_AI_MODEL;
  const aiAccessToken = str(v.aiAccessToken, ENV_ANON_KEY, 400).trim() || ENV_ANON_KEY;
  const ownerPasscode = str(v.ownerPasscode, DEFAULT_SETTINGS.ownerPasscode, 80).trim() || DEFAULT_OWNER_PASSCODE;

  const employeeModels = buildDefaultEmployeeModels(aiModel);
  if (isObj(v.employeeModels)) {
    for (const id of EMPLOYEE_IDS) {
      const m = str(v.employeeModels[id], '', 80).trim();
      if (m) employeeModels[id] = m;
    }
  }

  const customJobdesks = buildDefaultCustomJobdesks();
  if (isObj(v.customJobdesks)) {
    for (const id of EMPLOYEE_IDS) {
      const jd = str(v.customJobdesks[id], '', 4000);
      if (jd.trim()) customJobdesks[id] = jd;
    }
  }

  return {
    companyName: name || DEFAULT_SETTINGS.companyName,
    soundEnabled: typeof v.soundEnabled === 'boolean' ? v.soundEnabled : DEFAULT_SETTINGS.soundEnabled,
    theme: v.theme === 'light' ? 'light' : 'dark',
    speed,
    aiEndpointUrl,
    aiModel,
    employeeModels,
    liveAiMeeting: typeof v.liveAiMeeting === 'boolean' ? v.liveAiMeeting : DEFAULT_SETTINGS.liveAiMeeting,
    aiAccessToken,
    ownerPasscode,
    customJobdesks,
  };
}

export function sanitizeOwnerSession(v: unknown): OwnerSession {
  if (!isObj(v)) return { ...DEFAULT_OWNER_SESSION };
  const authenticated = v.authenticated === true;
  const label = str(v.label, '', 60).trim() || (authenticated ? 'Owner Kiranexa' : '');
  const method = authenticated ? 'passcode' : null;
  const loginAt = typeof v.loginAt === 'number' && Number.isFinite(v.loginAt) ? v.loginAt : null;
  const customJobdesks = buildDefaultCustomJobdesks();
  if (isObj(v.customJobdesks)) {
    for (const id of EMPLOYEE_IDS) {
      const jd = str(v.customJobdesks[id], '', 4000);
      if (jd.trim()) customJobdesks[id] = jd;
    }
  }

  return { authenticated, label, method, loginAt };
}

function loadBackupSettings(): Settings | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CONFIG_BACKUP_KEY);
    if (!raw) return null;
    return sanitizeSettings(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveConfigBackup(settings: Settings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CONFIG_BACKUP_KEY, JSON.stringify(settings));
  } catch {
    /* abaikan */
  }
}

export function loadPersisted(): LoadResult {
  const backup = loadBackupSettings();
  const baseSettings = backup ?? { ...DEFAULT_SETTINGS, employeeModels: buildDefaultEmployeeModels() };
  const empty: LoadResult = {
    tasks: [],
    logs: [],
    settings: baseSettings,
    stats: {},
    ownerSession: { ...DEFAULT_OWNER_SESSION },
    notice: null,
  };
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
    const mergedSettings = sanitizeSettings(parsed.settings);
    saveConfigBackup(mergedSettings);
    return {
      tasks,
      logs,
      settings: mergedSettings,
      stats,
      ownerSession: sanitizeOwnerSession(parsed.ownerSession),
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
    saveConfigBackup(data.settings);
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

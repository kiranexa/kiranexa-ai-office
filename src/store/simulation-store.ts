import { create } from 'zustand';
import { SimulationEngine, type SimEvent } from '@/lib/simulation-engine';
import { DEPARTMENTS } from '@/lib/departments';
import { EMPLOYEE_IDS, createInitialEmployees } from '@/lib/employees';
import {
  DEFAULT_SETTINGS,
  MAX_HISTORY,
  MAX_LOGS,
  loadPersisted,
  sanitizeSettings,
} from '@/lib/storage';
import { PRIORITY_LABEL, type TaskInput } from '@/lib/tasks';
import { playSound } from '@/lib/sound';
import { clamp, uid } from '@/lib/utils';
import type { Employee, LogEntry, LogKind, Settings, Task } from '@/types';

/** Engine tunggal; dibaca langsung oleh scene Phaser (tanpa re-render React). */
export const engine = new SimulationEngine();

export interface FocusRequest {
  kind: 'room' | 'employee' | 'zoom';
  id: string;
  nonce: number;
}

export interface MeetingView {
  title: string;
  endsAt: number;
}

interface SimulationState {
  hydrated: boolean;
  storageNotice: string | null;
  employees: Employee[];
  tasks: Task[];
  logs: LogEntry[];
  settings: Settings;
  paused: boolean;
  simTime: number;
  meeting: MeetingView | null;
  selectedEmployeeId: string | null;
  focusRequest: FocusRequest | null;
  prefillAssignee: string | null;

  hydrate: () => void;
  tick: (dtReal: number) => void;
  setPaused: (paused: boolean) => void;
  togglePaused: () => void;
  updateSettings: (patch: Partial<Settings>) => void;
  selectEmployee: (id: string | null) => void;
  requestFocus: (kind: FocusRequest['kind'], id: string) => void;
  consumeFocus: () => void;
  prefillTaskAssignee: (id: string | null) => void;
  createTask: (input: TaskInput, startNow: boolean) => void;
  startTask: (id: string) => void;
  completeTask: (id: string) => void;
  deleteTask: (id: string) => void;
  callMeeting: (mode: 'all' | string) => boolean;
  resetSimulation: () => void;
  resetSettings: () => void;
  dismissNotice: () => void;
}

let syncAcc = 0;
let nonce = 0;

function makeLog(empId: string | null, text: string, kind: LogKind): LogEntry {
  return { id: uid('log'), time: Date.now(), empId, text, kind };
}

function welcomeLog(text: string): LogEntry {
  return makeLog(null, text, 'system');
}

/** Tambah log (terbaru di depan) + riwayat aktivitas karyawan. */
function withLog(
  base: { logs: LogEntry[]; employees: Employee[] },
  empId: string | null,
  text: string,
  kind: LogKind,
): { logs: LogEntry[]; employees: Employee[] } {
  const entry = makeLog(empId, text, kind);
  const logs = [entry, ...base.logs].slice(0, MAX_LOGS);
  const employees = empId
    ? base.employees.map((e) =>
        e.id === empId
          ? { ...e, activityHistory: [{ id: entry.id, time: entry.time, text }, ...e.activityHistory].slice(0, MAX_HISTORY) }
          : e,
      )
    : base.employees;
  return { logs, employees };
}

function syncEmployees(employees: Employee[]): Employee[] {
  let changed = false;
  const next = employees.map((e) => {
    const rt = engine.getRuntime(e.id);
    if (!rt) return e;
    const prod = engine.productivityOf(e.id);
    if (rt.status === e.status && rt.taskId === e.currentTaskId && prod === e.productivity) return e;
    changed = true;
    return { ...e, status: rt.status, currentTaskId: rt.taskId, productivity: prod };
  });
  return changed ? next : employees;
}

function syncTasks(tasks: Task[]): Task[] {
  let changed = false;
  const next = tasks.map((t) => {
    if (t.status !== 'in_progress') return t;
    const rt = engine.findByTask(t.id);
    if (!rt) return t;
    const el = Math.min(t.durationMs, Math.floor(rt.taskElapsed));
    if (Math.abs(el - t.elapsedMs) < 50) return t;
    changed = true;
    return { ...t, elapsedMs: el };
  });
  return changed ? next : tasks;
}

function meetingView(): MeetingView | null {
  return engine.meeting ? { title: engine.meeting.title, endsAt: engine.meeting.endsAt } : null;
}

function applyEvents(
  s: Pick<SimulationState, 'tasks' | 'logs' | 'employees' | 'settings'>,
  events: SimEvent[],
): { tasks: Task[]; logs: LogEntry[]; employees: Employee[] } {
  let tasks = s.tasks;
  let logs = s.logs;
  let employees = s.employees;
  for (const ev of events) {
    if (ev.type === 'log') {
      ({ logs, employees } = withLog({ logs, employees }, ev.empId, ev.text, ev.kind));
      if (ev.kind === 'meeting' && s.settings.soundEnabled && ev.text.includes('dimulai')) playSound('meeting');
    } else if (ev.type === 'task_start') {
      tasks = tasks.map((t) =>
        t.id === ev.taskId ? { ...t, status: 'in_progress' as const, startedAt: t.startedAt ?? Date.now() } : t,
      );
      if (s.settings.soundEnabled) playSound('start');
    } else if (ev.type === 'task_done') {
      const t = tasks.find((x) => x.id === ev.taskId);
      if (t && t.status !== 'completed') {
        tasks = tasks.map((x) =>
          x.id === ev.taskId ? { ...x, status: 'completed' as const, elapsedMs: x.durationMs, completedAt: Date.now() } : x,
        );
        employees = employees.map((e) => (e.id === ev.empId ? { ...e, tasksCompleted: e.tasksCompleted + 1 } : e));
        ({ logs, employees } = withLog({ logs, employees }, ev.empId, `menyelesaikan tugas "${t.title}" (simulasi)`, 'task'));
        if (s.settings.soundEnabled) playSound('done');
      }
    }
  }
  return { tasks, logs, employees };
}

export const useSimulationStore = create<SimulationState>()((set, get) => ({
  hydrated: false,
  storageNotice: null,
  employees: createInitialEmployees(),
  tasks: [],
  logs: [],
  settings: { ...DEFAULT_SETTINGS },
  paused: false,
  simTime: 0,
  meeting: null,
  selectedEmployeeId: null,
  focusRequest: null,
  prefillAssignee: null,

  hydrate: () => {
    if (get().hydrated) return;
    const res = loadPersisted();
    const stats: Record<string, { workMs: number; totalMs: number }> = {};
    for (const [id, st] of Object.entries(res.stats)) stats[id] = { workMs: st.workMs, totalMs: st.totalMs };
    engine.reset(stats);
    const employees = syncEmployees(
      createInitialEmployees().map((e) => {
        const st = res.stats[e.id];
        return st ? { ...e, tasksCompleted: st.tasksCompleted, activityHistory: st.activityHistory } : e;
      }),
    );
    set({
      hydrated: true,
      storageNotice: res.notice,
      tasks: res.tasks,
      logs: res.logs.length > 0 ? res.logs : [welcomeLog('Simulasi Kiranexa AI Office dimulai (mode simulasi lokal).')],
      settings: res.settings,
      employees,
      simTime: 0,
      meeting: null,
    });
  },

  tick: (dtReal) => {
    const s = get();
    if (s.paused) return;
    const dt = clamp(dtReal, 0, 100) * s.settings.speed;
    const events = engine.step(dt, s.tasks);
    syncAcc += dtReal;
    if (events.length === 0 && syncAcc < 500) return;
    syncAcc = 0;
    set((state) => {
      const applied = applyEvents(state, events);
      return {
        tasks: syncTasks(applied.tasks),
        logs: applied.logs,
        employees: syncEmployees(applied.employees),
        simTime: engine.simTime,
        meeting: meetingView(),
      };
    });
  },

  setPaused: (paused) => set({ paused }),
  togglePaused: () => set((s) => ({ paused: !s.paused })),

  updateSettings: (patch) => set((s) => ({ settings: sanitizeSettings({ ...s.settings, ...patch }) })),

  selectEmployee: (id) => set({ selectedEmployeeId: id }),

  requestFocus: (kind, id) => {
    nonce += 1;
    set({ focusRequest: { kind, id, nonce } });
  },
  consumeFocus: () => set({ focusRequest: null }),
  prefillTaskAssignee: (id) => set({ prefillAssignee: id }),

  createTask: (input, startNow) => {
    const task: Task = {
      id: uid('task'),
      title: input.title.trim().slice(0, 120),
      description: input.description.trim().slice(0, 500),
      assigneeId: input.assigneeId,
      priority: input.priority,
      deadline: input.deadline,
      status: startNow ? 'queued' : 'pending',
      durationMs: clamp(Math.round(input.durationSec), 5, 600) * 1000,
      elapsedMs: 0,
      createdAt: Date.now(),
      startedAt: null,
      completedAt: null,
    };
    set((s) => {
      const l = withLog(
        s,
        task.assigneeId,
        `menerima tugas baru "${task.title}" (prioritas ${PRIORITY_LABEL[task.priority]}, simulasi)`,
        'task',
      );
      return { tasks: [task, ...s.tasks], logs: l.logs, employees: l.employees };
    });
  },

  startTask: (id) =>
    set((s) => {
      const t = s.tasks.find((x) => x.id === id);
      if (!t || t.status !== 'pending') return {};
      return { tasks: s.tasks.map((x) => (x.id === id ? { ...x, status: 'queued' as const } : x)) };
    }),

  completeTask: (id) => {
    const t = get().tasks.find((x) => x.id === id);
    if (!t || t.status === 'completed') return;
    engine.completeNow(id);
    set((s) => {
      const tasks = s.tasks.map((x) =>
        x.id === id ? { ...x, status: 'completed' as const, elapsedMs: x.durationMs, completedAt: Date.now() } : x,
      );
      const employees = s.employees.map((e) =>
        e.id === t.assigneeId ? { ...e, tasksCompleted: e.tasksCompleted + 1 } : e,
      );
      const l = withLog({ logs: s.logs, employees }, t.assigneeId, `menyelesaikan tugas "${t.title}" (ditandai selesai, simulasi)`, 'task');
      return { tasks, logs: l.logs, employees: syncEmployees(l.employees) };
    });
    if (get().settings.soundEnabled) playSound('done');
  },

  deleteTask: (id) => {
    const t = get().tasks.find((x) => x.id === id);
    if (!t) return;
    if (t.status === 'in_progress') engine.abortTask(id);
    set((s) => {
      const l = withLog(s, t.assigneeId, `tugas "${t.title}" dihapus`, 'task');
      return { tasks: s.tasks.filter((x) => x.id !== id), logs: l.logs, employees: syncEmployees(l.employees) };
    });
  },

  callMeeting: (mode) => {
    const s = get();
    let ids: string[] = EMPLOYEE_IDS;
    let title = 'All-Hands Meeting';
    if (mode !== 'all') {
      const d = DEPARTMENTS.find((x) => x.id === mode);
      if (!d) return false;
      ids = d.members;
      title = `Sync Tim ${d.name}`;
    }
    const events = engine.callMeeting(ids, title, 20000, s.tasks);
    if (!events) return false;
    set((state) => {
      const applied = applyEvents(state, events);
      return { ...applied, employees: syncEmployees(applied.employees), meeting: meetingView() };
    });
    return true;
  },

  resetSimulation: () => {
    engine.reset();
    set({
      tasks: [],
      logs: [welcomeLog('Simulasi direset ke kondisi awal.')],
      employees: createInitialEmployees(),
      simTime: 0,
      meeting: null,
      selectedEmployeeId: null,
    });
  },

  resetSettings: () => set({ settings: { ...DEFAULT_SETTINGS } }),
  dismissNotice: () => set({ storageNotice: null }),
}));


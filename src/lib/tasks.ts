import type { Task, TaskPriority, TaskStatus } from '@/types';

export const PRIORITY_LABEL: Record<TaskPriority, string> = {
  low: 'Rendah',
  medium: 'Sedang',
  high: 'Tinggi',
  urgent: 'Mendesak',
};

export const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  low: 1,
  medium: 2,
  high: 3,
  urgent: 4,
};

export const PRIORITY_COLOR: Record<TaskPriority, string> = {
  low: '#94a3b8',
  medium: '#38bdf8',
  high: '#f59e0b',
  urgent: '#ef4444',
};

export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  pending: 'Belum dimulai',
  queued: 'Dalam antrean',
  in_progress: 'Dikerjakan',
  completed: 'Selesai',
};

export const TASK_STATUS_COLOR: Record<TaskStatus, string> = {
  pending: '#94a3b8',
  queued: '#a78bfa',
  in_progress: '#22c55e',
  completed: '#38bdf8',
};

export interface TaskInput {
  title: string;
  description: string;
  assigneeId: string;
  priority: TaskPriority;
  deadline: string | null;
  /** Durasi simulasi dalam detik. */
  durationSec: number;
}

/** Tugas antrean berikutnya untuk seorang karyawan (prioritas tertinggi, lalu paling lama). */
export function pickQueued(tasks: Task[], employeeId: string): Task | null {
  let best: Task | null = null;
  for (const t of tasks) {
    if (t.status !== 'queued' || t.assigneeId !== employeeId) continue;
    if (
      best === null ||
      PRIORITY_WEIGHT[t.priority] > PRIORITY_WEIGHT[best.priority] ||
      (PRIORITY_WEIGHT[t.priority] === PRIORITY_WEIGHT[best.priority] && t.createdAt < best.createdAt)
    ) {
      best = t;
    }
  }
  return best;
}

export function taskProgress(t: Task): number {
  if (t.status === 'completed') return 1;
  if (t.durationMs <= 0) return 0;
  return Math.min(1, Math.max(0, t.elapsedMs / t.durationMs));
}

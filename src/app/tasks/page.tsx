'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Play, Trash2 } from 'lucide-react';
import { Card, Chip, EmptyState, PageHeader, ProgressBar, SimulationBanner, buttonCls } from '@/components/ui';
import { TaskForm } from '@/components/tasks/TaskForm';
import { useSimulationStore } from '@/store/simulation-store';
import { PRIORITY_COLOR, PRIORITY_LABEL, TASK_STATUS_COLOR, TASK_STATUS_LABEL, taskProgress } from '@/lib/tasks';
import { PROFILE_BY_ID } from '@/lib/employees';
import { cn, formatDateTime } from '@/lib/utils';
import type { TaskStatus } from '@/types';

type Filter = 'all' | 'open' | 'in_progress' | 'completed';

const FILTERS: Array<{ id: Filter; label: string }> = [
  { id: 'all', label: 'Semua' },
  { id: 'open', label: 'Menunggu' },
  { id: 'in_progress', label: 'Berjalan' },
  { id: 'completed', label: 'Selesai' },
];

const matches = (f: Filter, s: TaskStatus) =>
  f === 'all' || (f === 'open' && (s === 'pending' || s === 'queued')) || f === s;

export default function TasksPage() {
  const tasks = useSimulationStore((s) => s.tasks);
  const startTask = useSimulationStore((s) => s.startTask);
  const completeTask = useSimulationStore((s) => s.completeTask);
  const deleteTask = useSimulationStore((s) => s.deleteTask);
  const [filter, setFilter] = useState<Filter>('all');
  const [today, setToday] = useState('');

  useEffect(() => {
    const d = new Date();
    const p = (n: number) => String(n).padStart(2, '0');
    setToday(`${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`);
  }, []);

  const list = tasks.filter((t) => matches(filter, t.status));

  return (
    <>
      <PageHeader title="Tasks" subtitle="Buat tugas, assign ke karyawan, dan saksikan simulasinya di Virtual Office." />
      <SimulationBanner className="mb-4" />
      <div className="grid gap-4 lg:grid-cols-[380px_1fr]">
        <div className="lg:sticky lg:top-16 lg:self-start">
          <TaskForm />
        </div>

        <div>
          <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Filter tugas">
            {FILTERS.map((f) => (
              <button key={f.id} type="button" onClick={() => setFilter(f.id)} className={cn(buttonCls, 'py-1 text-xs', filter === f.id && 'border-brand text-brand')}>
                {f.label}
              </button>
            ))}
          </div>

          {list.length === 0 ? (
            <EmptyState title="Belum ada tugas di daftar ini" hint="Buat tugas baru di formulir untuk memulai simulasi." />
          ) : (
            <ul className="space-y-3">
              <AnimatePresence initial={false}>
                {list.map((t) => {
                  const emp = PROFILE_BY_ID[t.assigneeId];
                  const overdue = !!t.deadline && !!today && t.status !== 'completed' && t.deadline < today;
                  return (
                    <motion.li key={t.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }}>
                      <Card>
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="font-semibold">{t.title}</h3>
                            {t.description ? <p className="mt-0.5 text-xs text-muted">{t.description}</p> : null}
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            <Chip color={PRIORITY_COLOR[t.priority]}>{PRIORITY_LABEL[t.priority]}</Chip>
                            <Chip color={TASK_STATUS_COLOR[t.status]}>{TASK_STATUS_LABEL[t.status]}</Chip>
                          </div>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                          <span>Assignee: <b className="text-ink">{emp?.nickname ?? t.assigneeId}</b></span>
                          {t.deadline ? <span className={overdue ? 'font-semibold text-red-500' : ''}>Deadline: {t.deadline}{overdue ? ' (lewat)' : ''}</span> : null}
                          <span>Durasi: {Math.round(t.durationMs / 1000)} dtk</span>
                          <span>Dibuat: {formatDateTime(t.createdAt)}</span>
                        </div>
                        <ProgressBar value={taskProgress(t)} color={emp?.accent} className="mt-3" />
                        <div className="mt-3 flex flex-wrap gap-2">
                          {t.status === 'pending' ? (
                            <button type="button" className={cn(buttonCls, 'py-1 text-xs')} onClick={() => startTask(t.id)}>
                              <Play className="h-3.5 w-3.5" /> Mulai
                            </button>
                          ) : null}
                          {t.status !== 'completed' ? (
                            <button type="button" className={cn(buttonCls, 'py-1 text-xs')} onClick={() => completeTask(t.id)}>
                              <Check className="h-3.5 w-3.5" /> Selesaikan
                            </button>
                          ) : null}
                          <button type="button" className={cn(buttonCls, 'py-1 text-xs hover:border-red-500/60 hover:text-red-500')} onClick={() => deleteTask(t.id)}>
                            <Trash2 className="h-3.5 w-3.5" /> Hapus
                          </button>
                        </div>
                      </Card>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          )}
        </div>
      </div>
    </>
  );
}

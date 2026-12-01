'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { useSimulationStore } from '@/store/simulation-store';
import { EMPLOYEE_PROFILES } from '@/lib/employees';
import { PRIORITY_LABEL } from '@/lib/tasks';
import { Card, inputCls, primaryBtnCls } from '../ui';
import type { TaskPriority } from '@/types';

const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high', 'urgent'];

export function TaskForm() {
  const createTask = useSimulationStore((s) => s.createTask);
  const prefill = useSimulationStore((s) => s.prefillAssignee);
  const clearPrefill = useSimulationStore((s) => s.prefillTaskAssignee);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assigneeId, setAssigneeId] = useState(EMPLOYEE_PROFILES[0].id);
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [deadline, setDeadline] = useState('');
  const [duration, setDuration] = useState(30);
  const [startNow, setStartNow] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (prefill) {
      setAssigneeId(prefill);
      clearPrefill(null);
    }
  }, [prefill, clearPrefill]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const t = title.trim();
    if (t.length < 3) {
      setError('Judul tugas minimal 3 karakter.');
      return;
    }
    setError(null);
    createTask({ title: t, description, assigneeId, priority, deadline: deadline || null, durationSec: duration }, startNow);
    setTitle('');
    setDescription('');
    setDeadline('');
  };

  const label = 'mb-1 block text-xs font-medium text-muted';

  return (
    <Card>
      <h2 className="mb-3 font-semibold">Buat tugas simulasi</h2>
      <form onSubmit={submit} className="space-y-3" noValidate>
        <div>
          <label className={label} htmlFor="t-title">Judul</label>
          <input id="t-title" className={inputCls} value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="mis. Susun laporan bulanan" aria-invalid={!!error} />
          {error ? <p className="mt-1 text-xs text-red-500">{error}</p> : null}
        </div>
        <div>
          <label className={label} htmlFor="t-desc">Deskripsi (opsional)</label>
          <textarea id="t-desc" rows={2} className={inputCls} value={description} maxLength={500} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={label} htmlFor="t-assignee">Assign ke</label>
            <select id="t-assignee" className={inputCls} value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>
              {EMPLOYEE_PROFILES.map((p) => (
                <option key={p.id} value={p.id}>{p.nickname} - {p.position}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="t-priority">Prioritas</label>
            <select id="t-priority" className={inputCls} value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className={label} htmlFor="t-deadline">Deadline (opsional)</label>
          <input id="t-deadline" type="date" className={inputCls} value={deadline} onChange={(e) => setDeadline(e.target.value)} />
        </div>
        <div>
          <label className={label} htmlFor="t-duration">Durasi simulasi: {duration} detik</label>
          <input id="t-duration" type="range" min={10} max={180} step={5} value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="w-full accent-indigo-500" />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={startNow} onChange={(e) => setStartNow(e.target.checked)} className="h-4 w-4 accent-indigo-500" />
          Mulai langsung setelah dibuat
        </label>
        <button type="submit" className={`${primaryBtnCls} w-full`}>
          <Plus className="h-4 w-4" /> Buat tugas
        </button>
      </form>
    </Card>
  );
}

'use client';

import { useRouter, usePathname } from 'next/navigation';
import { Crosshair, ListPlus } from 'lucide-react';
import { useSimulationStore } from '@/store/simulation-store';
import { DEPARTMENT_BY_ID } from '@/lib/departments';
import { taskProgress } from '@/lib/tasks';
import { formatTimeOnly } from '@/lib/utils';
import { PixelAvatar } from '../PixelAvatar';
import { StatusBadge } from '../StatusBadge';
import { Chip, ProgressBar, buttonCls } from '../ui';

export function EmployeeDetail({ employeeId }: { employeeId: string }) {
  const router = useRouter();
  const pathname = usePathname() ?? '';
  const employee = useSimulationStore((s) => s.employees.find((e) => e.id === employeeId));
  const task = useSimulationStore((s) => (employee?.currentTaskId ? s.tasks.find((t) => t.id === employee.currentTaskId) : undefined));
  const requestFocus = useSimulationStore((s) => s.requestFocus);
  const prefill = useSimulationStore((s) => s.prefillTaskAssignee);

  if (!employee) return null;
  const dept = DEPARTMENT_BY_ID[employee.department];
  const onOffice = pathname.replace(/\/+$/, '') === '/office';

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <PixelAvatar sprite={employee.sprite} accent={employee.accent} size={64} />
        <div className="min-w-0">
          <h3 className="truncate text-lg font-bold">{employee.name}</h3>
          <p className="text-sm text-muted">{employee.position}</p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            <Chip color={dept.color}>{dept.name}</Chip>
            <StatusBadge status={employee.status} />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {employee.personality.map((p) => (
          <Chip key={p}>{p}</Chip>
        ))}
      </div>

      <div className="rounded-xl border border-line bg-panel2 p-3">
        <div className="text-xs font-semibold uppercase tracking-wide text-muted">Tugas aktif</div>
        {task ? (
          <div className="mt-1.5">
            <div className="text-sm font-medium">{task.title}</div>
            <ProgressBar value={taskProgress(task)} color={employee.accent} className="mt-2" />
          </div>
        ) : (
          <p className="mt-1 text-sm text-muted">Tidak ada tugas aktif.</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-line bg-panel2 p-3">
          <div className="text-xs text-muted">Produktivitas (simulasi)</div>
          <div className="text-xl font-bold">{employee.productivity}%</div>
        </div>
        <div className="rounded-xl border border-line bg-panel2 p-3">
          <div className="text-xs text-muted">Tugas selesai</div>
          <div className="text-xl font-bold">{employee.tasksCompleted}</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={buttonCls}
          onClick={() => {
            requestFocus('employee', employee.id);
            if (!onOffice) router.push('/office/');
          }}
        >
          <Crosshair className="h-4 w-4" /> {onOffice ? 'Fokus kamera' : 'Lihat di kantor'}
        </button>
        <button
          type="button"
          className={buttonCls}
          onClick={() => {
            prefill(employee.id);
            router.push('/tasks/');
          }}
        >
          <ListPlus className="h-4 w-4" /> Beri tugas
        </button>
      </div>

      <div>
        <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Riwayat aktivitas</div>
        {employee.activityHistory.length === 0 ? (
          <p className="text-sm text-muted">Belum ada aktivitas tercatat.</p>
        ) : (
          <ul className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
            {employee.activityHistory.slice(0, 12).map((a) => (
              <li key={a.id} className="rounded-lg bg-panel2 px-2.5 py-1.5 text-xs">
                <span className="font-mono text-muted">{formatTimeOnly(a.time)}</span> - {a.text}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

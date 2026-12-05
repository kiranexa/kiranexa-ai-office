'use client';

import { useEffect, type ReactNode } from 'react';
import { useSimulationStore } from '@/store/simulation-store';
import { savePersisted } from '@/lib/storage';

export function SimulationProvider({ children }: { children: ReactNode }) {
  const hydrate = useSimulationStore((s) => s.hydrate);
  const tick = useSimulationStore((s) => s.tick);
  const tasks = useSimulationStore((s) => s.tasks);
  const logs = useSimulationStore((s) => s.logs);
  const settings = useSimulationStore((s) => s.settings);
  const employees = useSimulationStore((s) => s.employees);
  const ownerSession = useSimulationStore((s) => s.ownerSession);
  const hydrated = useSimulationStore((s) => s.hydrated);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
  }, [settings.theme]);

  useEffect(() => {
    if (!hydrated) return;
    const stats: Record<string, { workMs: number; totalMs: number; tasksCompleted: number; activityHistory: typeof employees[0]['activityHistory'] }> = {};
    for (const e of employees) {
      stats[e.id] = {
        workMs: 0,
        totalMs: 0,
        tasksCompleted: e.tasksCompleted,
        activityHistory: e.activityHistory,
      };
    }
    savePersisted({
      tasks,
      logs,
      settings,
      stats,
      ownerSession,
    });
  }, [hydrated, tasks, logs, settings, employees, ownerSession]);

  useEffect(() => {
    if (!hydrated) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = now - last;
      last = now;
      tick(dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [hydrated, tick]);

  return <>{children}</>;
}

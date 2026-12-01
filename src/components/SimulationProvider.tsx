'use client';

import { useEffect, type ReactNode } from 'react';
import { savePersisted } from '@/lib/storage';
import { engine, useSimulationStore } from '@/store/simulation-store';

/** Menjalankan SATU clock simulasi (requestAnimationFrame), hydrate LocalStorage, persist, dan tema. */
export function SimulationProvider({ children }: { children: ReactNode }) {
  const theme = useSimulationStore((s) => s.settings.theme);

  useEffect(() => {
    useSimulationStore.getState().hydrate();
  }, []);

  // Clock terpusat
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = now - last;
      last = now;
      useSimulationStore.getState().tick(dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Persistensi (throttle 1 detik + flush saat tab ditutup)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const save = () => {
      timer = null;
      const s = useSimulationStore.getState();
      if (!s.hydrated) return;
      const stats: Record<string, { workMs: number; totalMs: number; tasksCompleted: number; activityHistory: typeof s.employees[number]['activityHistory'] }> = {};
      const eng = engine.getStats();
      for (const e of s.employees) {
        stats[e.id] = {
          workMs: eng[e.id]?.workMs ?? 0,
          totalMs: eng[e.id]?.totalMs ?? 0,
          tasksCompleted: e.tasksCompleted,
          activityHistory: e.activityHistory,
        };
      }
      savePersisted({ tasks: s.tasks, logs: s.logs, settings: s.settings, stats });
    };
    const unsub = useSimulationStore.subscribe((state, prev) => {
      if (!state.hydrated) return;
      if (state.tasks === prev.tasks && state.logs === prev.logs && state.settings === prev.settings && state.employees === prev.employees) return;
      if (timer === null) timer = setTimeout(save, 1000);
    });
    const flush = () => {
      if (timer) clearTimeout(timer);
      save();
    };
    window.addEventListener('beforeunload', flush);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') flush();
    });
    return () => {
      unsub();
      window.removeEventListener('beforeunload', flush);
      if (timer) clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  return <>{children}</>;
}

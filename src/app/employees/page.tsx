'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Crosshair, X } from 'lucide-react';
import { Card, Chip, PageHeader, ProgressBar, buttonCls } from '@/components/ui';
import { PixelAvatar } from '@/components/PixelAvatar';
import { StatusBadge } from '@/components/StatusBadge';
import { EmployeeDetail } from '@/components/employees/EmployeeDetail';
import { useSimulationStore } from '@/store/simulation-store';
import { DEPARTMENTS } from '@/lib/departments';
import { cn } from '@/lib/utils';
import type { DepartmentId } from '@/types';

export default function EmployeesPage() {
  const router = useRouter();
  const employees = useSimulationStore((s) => s.employees);
  const tasks = useSimulationStore((s) => s.tasks);
  const requestFocus = useSimulationStore((s) => s.requestFocus);
  const [dept, setDept] = useState<DepartmentId | 'all'>('all');
  const [openId, setOpenId] = useState<string | null>(null);

  const list = employees.filter((e) => dept === 'all' || e.department === dept);

  return (
    <>
      <PageHeader title="Employees" subtitle="10 karyawan virtual Kiranexa. Klik kartu untuk melihat profil lengkap." />
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter departemen">
        <button type="button" onClick={() => setDept('all')} className={cn(buttonCls, 'py-1 text-xs', dept === 'all' && 'border-brand text-brand')}>
          Semua
        </button>
        {DEPARTMENTS.map((d) => (
          <button key={d.id} type="button" onClick={() => setDept(d.id)} className={cn(buttonCls, 'py-1 text-xs', dept === d.id && 'border-brand text-brand')}>
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
            {d.name}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((e) => {
          const t = e.currentTaskId ? tasks.find((x) => x.id === e.currentTaskId) : undefined;
          const d = DEPARTMENTS.find((x) => x.id === e.department);
          return (
            <motion.div key={e.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="transition hover:border-brand/50">
                <button type="button" onClick={() => setOpenId(e.id)} className="flex w-full items-center gap-3 text-left">
                  <PixelAvatar sprite={e.sprite} accent={e.accent} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold">{e.name}</div>
                    <div className="truncate text-xs text-muted">{e.position}</div>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {d ? <Chip color={d.color}>{d.name}</Chip> : null}
                      <StatusBadge status={e.status} />
                    </div>
                  </div>
                </button>
                <div className="mt-3 text-xs text-muted">Tugas: {t ? t.title : 'tidak ada'}</div>
                <div className="mt-2 flex items-center gap-2">
                  <ProgressBar value={e.productivity / 100} color={e.accent} />
                  <span className="font-mono text-xs">{e.productivity}%</span>
                </div>
                <button
                  type="button"
                  className={cn(buttonCls, 'mt-3 w-full py-1 text-xs')}
                  onClick={() => {
                    requestFocus('employee', e.id);
                    router.push('/office/');
                  }}
                >
                  <Crosshair className="h-3.5 w-3.5" /> Lihat di kantor
                </button>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {openId ? (
          <motion.div key="drawer" className="fixed inset-0 z-50 flex justify-end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button type="button" aria-label="Tutup" className="absolute inset-0 bg-black/50" onClick={() => setOpenId(null)} />
            <motion.aside
              initial={{ x: 60 }}
              animate={{ x: 0 }}
              exit={{ x: 60 }}
              className="relative h-full w-full max-w-md overflow-y-auto border-l border-line bg-panel p-5"
            >
              <button type="button" aria-label="Tutup panel" onClick={() => setOpenId(null)} className="absolute right-4 top-4 text-muted hover:text-ink">
                <X className="h-5 w-5" />
              </button>
              <EmployeeDetail employeeId={openId} />
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

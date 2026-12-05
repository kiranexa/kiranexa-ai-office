'use client';

import { motion } from 'framer-motion';
import { CheckCircle2, Clock, Gauge, Users, Zap } from 'lucide-react';
import type { ReactNode } from 'react';
import { Card, Chip, EmptyState, PageHeader, ProgressBar, SimulationBanner } from '@/components/ui';
import { StatusBadge } from '@/components/StatusBadge';
import { useSimulationStore } from '@/store/simulation-store';
import { DEPARTMENTS } from '@/lib/departments';
import { formatTimeOnly } from '@/lib/utils';

function Stat({ icon, label, value, hint }: { icon: ReactNode; label: string; value: string | number; hint?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      <Card className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/15 text-brand">{icon}</div>
        <div>
          <div className="text-xs text-muted">{label}</div>
          <div className="text-2xl font-bold leading-tight">{value}</div>
          {hint ? <div className="text-[11px] text-muted">{hint}</div> : null}
        </div>
      </Card>
    </motion.div>
  );
}

export default function DashboardPage() {
  const employees = useSimulationStore((s) => s.employees);
  const tasks = useSimulationStore((s) => s.tasks);
  const logs = useSimulationStore((s) => s.logs);

  const active = employees.filter((e) => e.currentTaskId !== null || e.status === 'meeting').length;
  const done = tasks.filter((t) => t.status === 'completed').length;
  const pending = tasks.length - done;
  const avg = Math.round(employees.reduce((a, e) => a + e.productivity, 0) / Math.max(1, employees.length));
  const byId = Object.fromEntries(employees.map((e) => [e.id, e]));

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Ringkasan aktivitas kantor virtual (data simulasi)." />
      <SimulationBanner className="mb-4" />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Stat icon={<Users className="h-5 w-5" />} label="Jumlah karyawan" value={employees.length} />
        <Stat icon={<Zap className="h-5 w-5" />} label="Karyawan aktif" value={active} hint="Sedang bertugas / meeting" />
        <Stat icon={<CheckCircle2 className="h-5 w-5" />} label="Tugas selesai" value={done} />
        <Stat icon={<Clock className="h-5 w-5" />} label="Tugas tertunda" value={pending} />
        <Stat icon={<Gauge className="h-5 w-5" />} label="Produktivitas rata-rata" value={`${avg}%`} hint="Skor simulasi" />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h2 className="mb-3 font-semibold">Produktivitas per karyawan</h2>
          <ul className="space-y-2.5">
            {[...employees]
              .sort((a, b) => b.productivity - a.productivity)
              .map((e) => (
                <li key={e.id} className="grid grid-cols-[110px_1fr_auto] items-center gap-3 text-sm">
                  <span className="truncate font-medium">{e.nickname}</span>
                  <ProgressBar value={e.productivity / 100} color={e.accent} />
                  <span className="w-10 text-right font-mono text-xs text-muted">{e.productivity}%</span>
                </li>
              ))}
          </ul>
        </Card>

        <Card>
          <h2 className="mb-3 font-semibold">Aktivitas terbaru</h2>
          {logs.length === 0 ? (
            <EmptyState title="Belum ada aktivitas" />
          ) : (
            <ul className="space-y-2">
              {logs.slice(0, 8).map((l) => (
                <li key={l.id} className="rounded-lg bg-panel2 px-2.5 py-2 text-xs">
                  <span className="font-mono text-muted">{formatTimeOnly(l.time)}</span>{' '}
                  {l.empId && byId[l.empId] ? <b>{byId[l.empId].nickname} </b> : <b>Sistem: </b>}
                  {l.text}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <h2 className="mb-3 mt-6 font-semibold">Ringkasan departemen</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {DEPARTMENTS.map((d) => {
          const members = employees.filter((e) => e.department === d.id);
          const act = members.filter((e) => e.currentTaskId !== null || e.status === 'meeting').length;
          const prod = Math.round(members.reduce((a, e) => a + e.productivity, 0) / Math.max(1, members.length));
          const completed = members.reduce((a, e) => a + e.tasksCompleted, 0);
          return (
            <Card key={d.id}>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{d.name}</h3>
                <Chip color={d.color}>{members.length} orang</Chip>
              </div>
              <p className="mt-1 text-xs text-muted">{d.description}</p>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-lg bg-panel2 p-2"><div className="text-lg font-bold">{act}</div>aktif</div>
                <div className="rounded-lg bg-panel2 p-2"><div className="text-lg font-bold">{completed}</div>selesai</div>
                <div className="rounded-lg bg-panel2 p-2"><div className="text-lg font-bold">{prod}%</div>produktif</div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {members.map((m) => (
                  <span key={m.id} className="inline-flex items-center gap-1 text-[11px]">
                    {m.nickname} <StatusBadge status={m.status} />
                  </span>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}

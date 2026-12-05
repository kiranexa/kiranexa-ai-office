'use client';

import { useMemo, useState } from 'react';
import { Card, Chip, EmptyState, PageHeader, SimulationBanner, inputCls } from '@/components/ui';
import { useSimulationStore } from '@/store/simulation-store';
import { DEPARTMENTS } from '@/lib/departments';
import { EMPLOYEE_PROFILES } from '@/lib/employees';
import { formatDateLabel, formatTimeOnly } from '@/lib/utils';
import type { LogKind } from '@/types';

const KIND_META: Record<LogKind, { label: string; color: string }> = {
  task: { label: 'Tugas', color: '#22c55e' },
  meeting: { label: 'Meeting', color: '#a78bfa' },
  break: { label: 'Istirahat', color: '#fb923c' },
  system: { label: 'Sistem', color: '#94a3b8' },
};

const PAGE = 50;

export default function ActivityPage() {
  const logs = useSimulationStore((s) => s.logs);
  const [emp, setEmp] = useState('all');
  const [dept, setDept] = useState('all');
  const [kind, setKind] = useState('all');
  const [limit, setLimit] = useState(PAGE);

  const filtered = useMemo(
    () =>
      logs.filter((l) => {
        if (kind !== 'all' && l.kind !== kind) return false;
        if (emp !== 'all' && l.empId !== emp) return false;
        if (dept !== 'all') {
          const p = l.empId ? EMPLOYEE_PROFILES.find((x) => x.id === l.empId) : undefined;
          if (!p || p.department !== dept) return false;
        }
        return true;
      }),
    [logs, emp, dept, kind],
  );

  const shown = filtered.slice(0, limit);
  const groups: Array<{ label: string; items: typeof shown }> = [];
  for (const l of shown) {
    const label = formatDateLabel(l.time);
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.items.push(l);
    else groups.push({ label, items: [l] });
  }

  return (
    <>
      <PageHeader title="Activity Log" subtitle="Timeline aktivitas simulasi, terbaru di atas." />
      <SimulationBanner className="mb-4" />
      <Card className="mb-4 grid gap-3 sm:grid-cols-3">
        <label className="text-xs text-muted">
          Karyawan
          <select className={`${inputCls} mt-1`} value={emp} onChange={(e) => { setEmp(e.target.value); setLimit(PAGE); }}>
            <option value="all">Semua karyawan</option>
            {EMPLOYEE_PROFILES.map((p) => <option key={p.id} value={p.id}>{p.nickname}</option>)}
          </select>
        </label>
        <label className="text-xs text-muted">
          Departemen
          <select className={`${inputCls} mt-1`} value={dept} onChange={(e) => { setDept(e.target.value); setLimit(PAGE); }}>
            <option value="all">Semua departemen</option>
            {DEPARTMENTS.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </label>
        <label className="text-xs text-muted">
          Jenis
          <select className={`${inputCls} mt-1`} value={kind} onChange={(e) => { setKind(e.target.value); setLimit(PAGE); }}>
            <option value="all">Semua jenis</option>
            {(Object.keys(KIND_META) as LogKind[]).map((k) => <option key={k} value={k}>{KIND_META[k].label}</option>)}
          </select>
        </label>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState title="Tidak ada aktivitas yang cocok" hint="Ubah filter atau tunggu simulasi berjalan." />
      ) : (
        <div className="space-y-5">
          {groups.map((g) => (
            <div key={g.label}>
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{g.label}</h2>
              <ul className="space-y-2 border-l-2 border-line pl-4">
                {g.items.map((l) => {
                  const p = l.empId ? EMPLOYEE_PROFILES.find((x) => x.id === l.empId) : undefined;
                  const m = KIND_META[l.kind];
                  return (
                    <li key={l.id} className="relative rounded-xl border border-line bg-panel px-3 py-2 text-sm">
                      <span className="absolute -left-[22px] top-3 h-2.5 w-2.5 rounded-full" style={{ backgroundColor: m.color }} />
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-muted">{formatTimeOnly(l.time)}</span>
                        <Chip color={m.color}>{m.label}</Chip>
                        <span><b>{p ? p.nickname : 'Sistem'}</b> {l.text}</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          {filtered.length > limit ? (
            <button type="button" className="mx-auto block rounded-lg border border-line bg-panel2 px-4 py-2 text-sm hover:border-brand/60" onClick={() => setLimit((n) => n + PAGE)}>
              Muat lebih banyak
            </button>
          ) : null}
        </div>
      )}
    </>
  );
}

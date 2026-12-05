'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AtSign, Edit3, ListTodo, RotateCcw, Save } from 'lucide-react';
import { Card, PageHeader, buttonCls } from '@/components/ui';
import { useSimulationStore } from '@/store/simulation-store';
import { DEPARTMENT_BY_ID, DEPARTMENTS } from '@/lib/departments';
import { PROFILE_BY_ID } from '@/lib/employees';
import { extractJobdeskMentions, getEmployeeSkillMd } from '@/lib/employee-skills';
import { STATUS_META } from '@/lib/status';
import { PixelAvatar } from '@/components/PixelAvatar';
import { StatusBadge } from '@/components/StatusBadge';
import type { DepartmentId } from '@/types';

export default function EmployeesPage() {
  const employees = useSimulationStore((s) => s.employees);
  const customJobdesks = useSimulationStore((s) => s.settings.customJobdesks);
  const setEmployeeJobdesk = useSimulationStore((s) => s.setEmployeeJobdesk);
  const resetEmployeeJobdesk = useSimulationStore((s) => s.resetEmployeeJobdesk);
  const prefill = useSimulationStore((s) => s.prefillTaskAssignee);

  const [dept, setDept] = useState<'all' | DepartmentId>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  const list = dept === 'all' ? employees : employees.filter((e) => e.department === dept);

  const startEdit = (empId: string) => {
    setEditingId(empId);
    setDraft(getEmployeeSkillMd(empId, customJobdesks[empId]));
  };

  const saveEdit = (empId: string) => {
    setEmployeeJobdesk(empId, draft);
    setEditingId(null);
  };

  return (
    <>
      <PageHeader
        title="Employees & Jobdesk"
        subtitle="Kelola jobdesk (.md) tiap karyawan dan relasi @mention antar rekan kerja."
      />

      <div className="mb-4 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setDept('all')}
          className={`${buttonCls} py-1.5 text-xs ${dept === 'all' ? 'border-brand bg-brand/15 text-brand' : ''}`}
        >
          Semua ({employees.length})
        </button>
        {DEPARTMENTS.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => setDept(d.id)}
            className={`${buttonCls} py-1.5 text-xs ${dept === d.id ? 'border-brand bg-brand/15 text-brand' : ''}`}
          >
            {d.name}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((emp) => {
          const mdText = getEmployeeSkillMd(emp.id, customJobdesks[emp.id]);
          const mentions = extractJobdeskMentions(mdText).filter((id) => id !== emp.id);
          const isEditing = editingId === emp.id;

          return (
            <Card key={emp.id} className="flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <PixelAvatar sprite={emp.sprite} accent={emp.accent} size={52} />
                    <div>
                      <div className="font-bold">{emp.nickname}</div>
                      <div className="text-xs text-muted">{emp.position}</div>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <StatusBadge status={emp.status} />
                        <span className="text-[11px] text-muted">{DEPARTMENT_BY_ID[emp.department]?.name}</span>
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-brand">{emp.productivity}%</span>
                </div>

                {/* Mention rekan kerja */}
                <div className="mt-3 flex flex-wrap items-center gap-1 text-[11px]">
                  <span className="inline-flex items-center gap-0.5 text-muted">
                    <AtSign className="h-3 w-3 text-brand" /> Mention:
                  </span>
                  {mentions.length === 0 ? (
                    <span className="italic text-muted">-</span>
                  ) : (
                    mentions.map((mId) => (
                      <span
                        key={mId}
                        className="rounded border border-brand/30 bg-brand/10 px-1.5 py-0.5 text-[10px] font-semibold text-brand"
                      >
                        @{mId} ({PROFILE_BY_ID[mId]?.nickname ?? mId})
                      </span>
                    ))
                  )}
                </div>

                {/* Isi jobdesk (.md) atau editor */}
                {isEditing ? (
                  <textarea
                    aria-label={`Jobdesk ${emp.nickname}`}
                    rows={7}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    className="mt-2.5 w-full rounded-xl border border-line bg-panel2 p-2.5 font-mono text-[11px] leading-relaxed text-ink focus:border-brand focus:outline-none"
                  />
                ) : (
                  <pre className="mt-2.5 max-h-36 overflow-y-auto whitespace-pre-wrap rounded-xl border border-line bg-panel2/70 p-2.5 font-mono text-[11px] leading-relaxed text-ink">
                    {mdText}
                  </pre>
                )}

                <div className="mt-2 text-[11px] text-muted">
                  Status: {STATUS_META[emp.status]?.label ?? emp.status} · Selesai: {emp.tasksCompleted} tugas
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5">
                {isEditing ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => saveEdit(emp.id)}
                      className={`${buttonCls} bg-brand px-2.5 py-1 text-xs font-bold text-white dark:text-slate-900`}
                    >
                      <Save className="h-3.5 w-3.5" /> Simpan
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className={`${buttonCls} px-2.5 py-1 text-xs`}
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEdit(emp.id)}
                      className={`${buttonCls} px-2.5 py-1 text-xs`}
                    >
                      <Edit3 className="h-3.5 w-3.5" /> Edit Jobdesk
                    </button>
                    <button
                      type="button"
                      onClick={() => resetEmployeeJobdesk(emp.id)}
                      title="Reset ke default .md"
                      className={`${buttonCls} px-2 py-1 text-xs`}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                <Link
                  href="/tasks"
                  onClick={() => prefill(emp.id)}
                  className={`${buttonCls} px-2.5 py-1 text-xs`}
                >
                  <ListTodo className="h-3.5 w-3.5" /> Beri tugas
                </Link>
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}

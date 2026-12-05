'use client';

import { useEffect, useState } from 'react';
import { AtSign, CheckSquare, FileEdit, Plus, RotateCcw, Save, Square } from 'lucide-react';
import { useSimulationStore } from '@/store/simulation-store';
import { EMPLOYEE_PROFILES, PROFILE_BY_ID } from '@/lib/employees';
import { extractJobdeskMentions, getEmployeeSkillMd } from '@/lib/employee-skills';
import { DEPARTMENT_BY_ID } from '@/lib/departments';
import { STATUS_META } from '@/lib/status';
import { formatTimeOnly } from '@/lib/utils';
import { PixelAvatar } from '../PixelAvatar';
import { StatusBadge } from '../StatusBadge';
import { buttonCls } from '../ui';

export function EmployeeDetail({ employeeId }: { employeeId: string }) {
  const emp = useSimulationStore((s) => s.employees.find((e) => e.id === employeeId));
  const tasks = useSimulationStore((s) => s.tasks);
  const customJobdesk = useSimulationStore((s) => s.settings.customJobdesks[employeeId]);
  const setEmployeeJobdesk = useSimulationStore((s) => s.setEmployeeJobdesk);
  const resetEmployeeJobdesk = useSimulationStore((s) => s.resetEmployeeJobdesk);
  const completeTask = useSimulationStore((s) => s.completeTask);
  const select = useSimulationStore((s) => s.selectEmployee);

  const [editingJobdesk, setEditingJobdesk] = useState(false);
  const [draftJobdesk, setDraftJobdesk] = useState('');
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    setDraftJobdesk(getEmployeeSkillMd(employeeId, customJobdesk));
    setEditingJobdesk(false);
    setSavedFlag(false);
  }, [employeeId, customJobdesk]);

  if (!emp) return null;
  const prof = PROFILE_BY_ID[emp.id];
  const dept = DEPARTMENT_BY_ID[emp.department];
  const activeTask = tasks.find((t) => t.id === emp.currentTaskId) ?? null;
  const currentMd = getEmployeeSkillMd(emp.id, customJobdesk);
  const mentionedIds = extractJobdeskMentions(currentMd).filter((id) => id !== emp.id);
  const coworkers = EMPLOYEE_PROFILES.filter((p) => p.id !== emp.id);

  const handleSaveJobdesk = () => {
    setEmployeeJobdesk(emp.id, draftJobdesk);
    setEditingJobdesk(false);
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 2000);
  };

  const insertMentionToDraft = (targetId: string) => {
    const tag = `@${targetId}`;
    setEditingJobdesk(true);
    setDraftJobdesk((prev) => {
      if (prev.includes(tag)) return prev;
      return `${prev.trim()}
- Koordinasi & bantu ${tag} sesuai tanggung jawab peran`;
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 pr-6">
        <PixelAvatar sprite={emp.sprite} accent={emp.accent} size={64} />
        <div>
          <h2 className="text-lg font-bold">{emp.nickname}</h2>
          <div className="text-xs text-muted">{emp.position}</div>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <StatusBadge status={emp.status} />
            <span className="text-xs text-muted">{dept?.name}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {emp.personality.map((p) => (
          <span key={p} className="rounded-full border border-line bg-panel2 px-2.5 py-0.5 text-xs">
            {p}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-xl bg-panel2 p-3 text-center">
        <div>
          <div className="text-lg font-bold">{emp.tasksCompleted}</div>
          <div className="text-[11px] text-muted">Tugas selesai</div>
        </div>
        <div>
          <div className="text-lg font-bold">{emp.productivity}%</div>
          <div className="text-[11px] text-muted">Produktivitas</div>
        </div>
      </div>

      {activeTask ? (
        <div className="rounded-xl border border-brand/40 bg-brand/5 p-3">
          <div className="flex items-center justify-between text-xs font-semibold text-brand">
            <span>{STATUS_META[emp.status]?.label ?? emp.status}</span>
            <span>Mode Deep Aktif</span>
          </div>
          <div className="mt-1 text-sm font-semibold">{activeTask.title}</div>
          <button type="button" onClick={() => completeTask(activeTask.id)} className={`${buttonCls} mt-2.5 w-full justify-center py-1.5 text-xs`}>
            <CheckSquare className="h-3.5 w-3.5" /> Selesaikan sekarang
          </button>
        </div>
      ) : (
        <div className="rounded-xl bg-panel2 p-3 text-xs text-muted">Belum ada tugas aktif yang sedang dikerjakan.</div>
      )}

      {/* Jobdesk & Mention (.md) per Karyawan */}
      <div className="rounded-xl border border-line bg-panel2/60 p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
            <FileEdit className="h-3.5 w-3.5 text-brand" /> Jobdesk & Mention (.md)
          </div>
          <div className="flex items-center gap-1">
            {!editingJobdesk ? (
              <button
                type="button"
                onClick={() => {
                  setDraftJobdesk(currentMd);
                  setEditingJobdesk(true);
                }}
                className={`${buttonCls} px-2.5 py-1 text-[11px]`}
              >
                Edit Jobdesk
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleSaveJobdesk}
                  className={`${buttonCls} bg-brand px-2.5 py-1 text-[11px] font-bold text-white dark:text-slate-900`}
                >
                  <Save className="h-3 w-3" /> Simpan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraftJobdesk(currentMd);
                    setEditingJobdesk(false);
                  }}
                  className={`${buttonCls} px-2 py-1 text-[11px]`}
                >
                  Batal
                </button>
              </>
            )}
          </div>
        </div>

        {/* Daftar rekan yang di-@mention di jobdesk */}
        <div className="mt-2">
          <div className="flex items-center gap-1 text-[11px] text-muted">
            <AtSign className="h-3 w-3 text-brand" />
            <span>Mention di jobdesk:</span>
          </div>
          <div className="mt-1 flex flex-wrap gap-1">
            {mentionedIds.length === 0 ? (
              <span className="text-[11px] italic text-muted">Belum ada @mention rekan</span>
            ) : (
              mentionedIds.map((mId) => (
                <span
                  key={mId}
                  className="rounded-md border border-brand/40 bg-brand/10 px-2 py-0.5 text-[11px] font-semibold text-brand"
                >
                  @{mId} ({PROFILE_BY_ID[mId]?.nickname ?? mId})
                </span>
              ))
            )}
          </div>
        </div>

        {/* Shortcut tambah @mention rekan (mis. @alex, @olivia) */}
        <div className="mt-2.5">
          <div className="text-[10px] font-medium text-muted">Tambah mention rekan ke jobdesk:</div>
          <div className="mt-1 flex flex-wrap gap-1">
            {coworkers.map((cw) => (
              <button
                key={cw.id}
                type="button"
                onClick={() => insertMentionToDraft(cw.id)}
                className="inline-flex items-center gap-0.5 rounded-md border border-line bg-panel px-1.5 py-0.5 text-[10px] text-muted hover:border-brand hover:text-ink"
              >
                <Plus className="h-2.5 w-2.5" /> @{cw.id}
              </button>
            ))}
          </div>
        </div>

        {editingJobdesk ? (
          <textarea
            aria-label={`Edit jobdesk ${emp.nickname}`}
            rows={8}
            value={draftJobdesk}
            onChange={(e) => setDraftJobdesk(e.target.value)}
            className="mt-2.5 w-full rounded-xl border border-line bg-panel p-2.5 font-mono text-[11px] leading-relaxed text-ink focus:border-brand focus:outline-none"
          />
        ) : (
          <pre className="mt-2.5 max-h-44 overflow-y-auto whitespace-pre-wrap rounded-xl border border-line bg-panel p-2.5 font-mono text-[11px] leading-relaxed text-ink">
            {currentMd}
          </pre>
        )}

        <div className="mt-2 flex items-center justify-between text-[11px]">
          {savedFlag ? (
            <span className="font-medium text-emerald-600 dark:text-emerald-400">Jobdesk tersimpan.</span>
          ) : (
            <span className="text-muted">Gunakan @nama untuk menyebut rekan yang dibantu.</span>
          )}
          <button
            type="button"
            onClick={() => resetEmployeeJobdesk(emp.id)}
            className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-ink"
          >
            <RotateCcw className="h-3 w-3" /> Reset .md
          </button>
        </div>
      </div>

      <div>
        <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">Riwayat Aktivitas</div>
        {emp.activityHistory.length === 0 ? (
          <div className="rounded-xl bg-panel2 p-3 text-xs text-muted">Belum ada aktivitas tercatat.</div>
        ) : (
          <ul className="space-y-1.5 text-xs">
            {emp.activityHistory.map((h) => (
              <li key={h.id} className="flex items-start gap-2 rounded-lg bg-panel2 px-2.5 py-1.5">
                <Square className="mt-1 h-2.5 w-2.5 shrink-0 fill-current text-brand" />
                <span className="flex-1">{h.text}</span>
                <span className="shrink-0 text-[10px] text-muted">{formatTimeOnly(h.time)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <button type="button" onClick={() => select(null)} className={`${buttonCls} w-full justify-center`}>
        Tutup detail
      </button>
    </div>
  );
}

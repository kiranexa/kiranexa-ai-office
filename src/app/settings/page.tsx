'use client';

import { useEffect, useState } from 'react';
import { Moon, RotateCcw, Sun } from 'lucide-react';
import { Card, PageHeader, SimulationBanner, buttonCls, inputCls } from '@/components/ui';
import { useSimulationStore } from '@/store/simulation-store';
import { cn } from '@/lib/utils';
import type { SimSpeed } from '@/types';

export default function SettingsPage() {
  const settings = useSimulationStore((s) => s.settings);
  const update = useSimulationStore((s) => s.updateSettings);
  const resetSim = useSimulationStore((s) => s.resetSimulation);
  const resetSettings = useSimulationStore((s) => s.resetSettings);
  const [name, setName] = useState(settings.companyName);

  useEffect(() => setName(settings.companyName), [settings.companyName]);

  const commitName = () => {
    const n = name.trim();
    if (n) update({ companyName: n });
    else setName(settings.companyName);
  };

  const speeds: SimSpeed[] = [1, 2, 4];
  const row = 'flex flex-wrap items-center justify-between gap-3 border-b border-line py-4 last:border-b-0';

  return (
    <>
      <PageHeader title="Settings" subtitle="Pengaturan disimpan otomatis di browser (LocalStorage)." />
      <SimulationBanner className="mb-4" />
      <Card className="max-w-2xl">
        <div className={row}>
          <div>
            <div className="font-medium">Nama perusahaan</div>
            <div className="text-xs text-muted">Tampil di sidebar.</div>
          </div>
          <input aria-label="Nama perusahaan" className={`${inputCls} sm:w-64`} value={name} maxLength={40} onChange={(e) => setName(e.target.value)} onBlur={commitName} onKeyDown={(e) => e.key === 'Enter' && commitName()} />
        </div>

        <div className={row}>
          <div>
            <div className="font-medium">Kecepatan simulasi</div>
            <div className="text-xs text-muted">Mempengaruhi gerakan dan progres tugas.</div>
          </div>
          <div className="inline-flex overflow-hidden rounded-lg border border-line" role="group" aria-label="Kecepatan">
            {speeds.map((s) => (
              <button key={s} type="button" aria-pressed={settings.speed === s} onClick={() => update({ speed: s })} className={cn('px-4 py-1.5 text-sm font-bold', settings.speed === s ? 'bg-brand text-white dark:text-slate-900' : 'bg-panel2')}>
                x{s}
              </button>
            ))}
          </div>
        </div>

        <div className={row}>
          <div>
            <div className="font-medium">Suara</div>
            <div className="text-xs text-muted">Efek bunyi saat tugas selesai atau meeting dimulai.</div>
          </div>
          <button type="button" role="switch" aria-checked={settings.soundEnabled} onClick={() => update({ soundEnabled: !settings.soundEnabled })} className={cn('relative h-7 w-12 rounded-full transition', settings.soundEnabled ? 'bg-brand' : 'bg-line')}>
            <span className={cn('absolute top-1 h-5 w-5 rounded-full bg-white transition-all', settings.soundEnabled ? 'left-6' : 'left-1')} />
          </button>
        </div>

        <div className={row}>
          <div>
            <div className="font-medium">Tema</div>
            <div className="text-xs text-muted">Gelap atau terang.</div>
          </div>
          <div className="inline-flex overflow-hidden rounded-lg border border-line" role="group" aria-label="Tema">
            <button type="button" aria-pressed={settings.theme === 'dark'} onClick={() => update({ theme: 'dark' })} className={cn('inline-flex items-center gap-1.5 px-4 py-1.5 text-sm', settings.theme === 'dark' ? 'bg-brand text-white dark:text-slate-900' : 'bg-panel2')}>
              <Moon className="h-4 w-4" /> Gelap
            </button>
            <button type="button" aria-pressed={settings.theme === 'light'} onClick={() => update({ theme: 'light' })} className={cn('inline-flex items-center gap-1.5 px-4 py-1.5 text-sm', settings.theme === 'light' ? 'bg-brand text-white' : 'bg-panel2')}>
              <Sun className="h-4 w-4" /> Terang
            </button>
          </div>
        </div>

        <div className={row}>
          <div>
            <div className="font-medium">Reset simulasi</div>
            <div className="text-xs text-muted">Hapus semua tugas, log, dan statistik. Pengaturan tetap.</div>
          </div>
          <button
            type="button"
            className={cn(buttonCls, 'hover:border-red-500/60 hover:text-red-500')}
            onClick={() => {
              if (window.confirm('Reset simulasi? Semua tugas, log aktivitas, dan statistik akan dihapus.')) resetSim();
            }}
          >
            <RotateCcw className="h-4 w-4" /> Reset simulasi
          </button>
        </div>

        <div className={row}>
          <div>
            <div className="font-medium">Reset pengaturan</div>
            <div className="text-xs text-muted">Kembalikan nama, kecepatan, suara, dan tema ke default.</div>
          </div>
          <button type="button" className={buttonCls} onClick={resetSettings}>
            Reset pengaturan
          </button>
        </div>
      </Card>
    </>
  );
}

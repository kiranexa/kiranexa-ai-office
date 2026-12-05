'use client';

import { useEffect, useState } from 'react';
import { Clock, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useSimulationStore } from '@/store/simulation-store';
import { formatClock, formatWibClock, cn } from '@/lib/utils';
import type { SimSpeed } from '@/types';

const SPEEDS: SimSpeed[] = [1, 2, 4];

export function WabClockBadge() {
  const [now, setNow] = useState<number>(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="inline-flex items-center gap-1 rounded-lg border border-line bg-panel2 px-2.5 py-1 font-mono text-xs tabular-nums text-ink">
      <Clock className="h-3.5 w-3.5 text-brand" />
      {formatWibClock(now)}
    </span>
  );
}

export function SimClock() {
  const t = useSimulationStore((s) => s.simTime);
  return <span className="font-mono text-xs tabular-nums text-muted">Sim {formatClock(t)}</span>;
}

export function SimControls({ showClock = true }: { showClock?: boolean }) {
  const paused = useSimulationStore((s) => s.paused);
  const speed = useSimulationStore((s) => s.settings.speed);
  const sound = useSimulationStore((s) => s.settings.soundEnabled);
  const togglePaused = useSimulationStore((s) => s.togglePaused);
  const updateSettings = useSimulationStore((s) => s.updateSettings);

  const btn =
    'inline-flex h-8 items-center justify-center rounded-lg border border-line bg-panel2 px-2.5 text-xs font-semibold transition hover:border-brand/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={togglePaused} className={cn(btn, 'gap-1.5', paused && 'border-amber-500/60 text-amber-500')} aria-label={paused ? 'Lanjutkan simulasi' : 'Jeda simulasi'}>
        {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
        <span className="hidden sm:inline">{paused ? 'Resume' : 'Pause'}</span>
      </button>
      <div className="inline-flex overflow-hidden rounded-lg border border-line" role="group" aria-label="Kecepatan simulasi">
        {SPEEDS.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={speed === s}
            onClick={() => updateSettings({ speed: s })}
            className={cn('h-8 px-2.5 text-xs font-bold transition', speed === s ? 'bg-brand text-white dark:text-slate-900' : 'bg-panel2 hover:text-brand')}
          >
            x{s}
          </button>
        ))}
      </div>
      <button type="button" onClick={() => updateSettings({ soundEnabled: !sound })} className={btn} aria-pressed={sound} aria-label={sound ? 'Matikan suara' : 'Nyalakan suara'}>
        {sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
      </button>
      {showClock ? (
        <>
          <WabClockBadge />
          <SimClock />
        </>
      ) : null}
    </div>
  );
}

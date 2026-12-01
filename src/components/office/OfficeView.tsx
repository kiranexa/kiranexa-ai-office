'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Maximize2, Minimize2, Presentation, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useSimulationStore } from '@/store/simulation-store';
import { ROOMS } from '@/lib/office-layout';
import { cn, formatClock } from '@/lib/utils';
import { SimControls } from '../SimControls';
import { EmployeeDetail } from '../employees/EmployeeDetail';
import { buttonCls } from '../ui';
import OfficeCanvas from './OfficeCanvas';

export function OfficeView() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [fs, setFs] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const selected = useSimulationStore((s) => s.selectedEmployeeId);
  const meeting = useSimulationStore((s) => s.meeting);
  const simTime = useSimulationStore((s) => s.simTime);
  const select = useSimulationStore((s) => s.selectEmployee);
  const requestFocus = useSimulationStore((s) => s.requestFocus);
  const callMeeting = useSimulationStore((s) => s.callMeeting);

  useEffect(() => {
    const onChange = () => setFs(document.fullscreenElement === wrapRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 2500);
    return () => clearTimeout(t);
  }, [msg]);

  const toggleFs = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await wrapRef.current?.requestFullscreen();
    } catch {
      setMsg('Fullscreen tidak didukung browser ini.');
    }
  };

  const meetingLeft = meeting ? Math.max(0, meeting.endsAt - simTime) : 0;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="no-scrollbar flex max-w-full gap-1.5 overflow-x-auto pb-1" role="group" aria-label="Navigasi ruangan">
          {ROOMS.map((r) => (
            <button key={r.id} type="button" onClick={() => requestFocus('room', r.id)} className={cn(buttonCls, 'whitespace-nowrap py-1 text-xs')}>
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: r.accent }} />
              {r.name}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={buttonCls}
          onClick={() => {
            const ok = callMeeting('all');
            setMsg(ok ? 'All-Hands Meeting dimulai (simulasi).' : 'Meeting sedang berlangsung.');
          }}
        >
          <Presentation className="h-4 w-4" /> Rapat semua
        </button>
      </div>

      <div
        ref={wrapRef}
        className="relative h-[calc(100dvh-230px)] min-h-[380px] overflow-hidden rounded-2xl border border-line bg-[#0b1020] md:h-[calc(100dvh-190px)]"
        style={fs ? { height: '100dvh', borderRadius: 0 } : undefined}
      >
        <OfficeCanvas />

        <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-start justify-between gap-2 p-2">
          <div className="pointer-events-auto rounded-xl bg-[#0b1020]/80 p-1.5 text-slate-100 backdrop-blur">
            <SimControls showClock={false} />
          </div>
          <div className="pointer-events-auto flex gap-1.5 rounded-xl bg-[#0b1020]/80 p-1.5 backdrop-blur">
            <button type="button" aria-label="Perbesar" className={cn(buttonCls, 'h-8 px-2')} onClick={() => requestFocus('zoom', 'in')}>
              <ZoomIn className="h-4 w-4" />
            </button>
            <button type="button" aria-label="Perkecil" className={cn(buttonCls, 'h-8 px-2')} onClick={() => requestFocus('zoom', 'out')}>
              <ZoomOut className="h-4 w-4" />
            </button>
            <button type="button" aria-label="Tampilkan seluruh kantor" className={cn(buttonCls, 'h-8 px-2')} onClick={() => requestFocus('zoom', 'fit')}>
              <RotateCcw className="h-4 w-4" />
            </button>
            <button type="button" aria-label={fs ? 'Keluar fullscreen' : 'Fullscreen'} className={cn(buttonCls, 'h-8 px-2')} onClick={toggleFs}>
              {fs ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-2 left-2 flex flex-col gap-1.5">
          {meeting ? (
            <div className="rounded-lg bg-violet-600/90 px-3 py-1.5 text-xs font-semibold text-white">
              Meeting: {meeting.title} - sisa {formatClock(meetingLeft)} (simulasi)
            </div>
          ) : null}
          {msg ? <div className="rounded-lg bg-slate-900/90 px-3 py-1.5 text-xs text-white">{msg}</div> : null}
          <div className="rounded-lg bg-[#0b1020]/70 px-2.5 py-1 text-[11px] text-slate-300">
            Seret = geser - scroll/cubit = zoom - klik karakter = detail
          </div>
        </div>

        <AnimatePresence>
          {selected ? (
            <motion.aside
              key="panel"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ duration: 0.2 }}
              className="absolute bottom-0 right-0 top-14 z-10 w-full max-w-sm overflow-y-auto border-l border-line bg-panel/95 p-4 shadow-2xl backdrop-blur sm:top-14 sm:rounded-tl-2xl"
            >
              <button type="button" aria-label="Tutup panel" onClick={() => select(null)} className="absolute right-3 top-3 rounded-lg p-1 text-muted hover:text-ink">
                <X className="h-5 w-5" />
              </button>
              <EmployeeDetail employeeId={selected} />
            </motion.aside>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}

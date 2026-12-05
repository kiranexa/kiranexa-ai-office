'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckSquare,
  Maximize2,
  Minimize2,
  Presentation,
  RotateCcw,
  Send,
  Square,
  Users,
  Video,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useSimulationStore } from '@/store/simulation-store';
import { ROOMS } from '@/lib/office-layout';
import { EMPLOYEE_PROFILES, PROFILE_BY_ID } from '@/lib/employees';
import { cn, formatClock, formatTimeOnly } from '@/lib/utils';
import { SimControls } from '../SimControls';
import { PixelAvatar } from '../PixelAvatar';
import { EmployeeDetail } from '../employees/EmployeeDetail';
import { buttonCls, inputCls } from '../ui';
import OfficeCanvas from './OfficeCanvas';

export function OfficeView() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [fs, setFs] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [meetingOpen, setMeetingOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [selectedSpeakers, setSelectedSpeakers] = useState<string[]>(['alex']);

  const selected = useSimulationStore((s) => s.selectedEmployeeId);
  const meeting = useSimulationStore((s) => s.meeting);
  const meetingMessages = useSimulationStore((s) => s.meetingMessages);
  const aiReplying = useSimulationStore((s) => s.aiReplying);
  const replyingEmployeeId = useSimulationStore((s) => s.replyingEmployeeId);
  const simTime = useSimulationStore((s) => s.simTime);
  const select = useSimulationStore((s) => s.selectEmployee);
  const requestFocus = useSimulationStore((s) => s.requestFocus);
  const callMeeting = useSimulationStore((s) => s.callMeeting);
  const endMeeting = useSimulationStore((s) => s.endMeeting);
  const sendMeetingMessage = useSimulationStore((s) => s.sendMeetingMessage);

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

  useEffect(() => {
    if (selected && !selectedSpeakers.includes(selected)) {
      setSelectedSpeakers([selected]);
    }
  }, [selected]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [meetingMessages, aiReplying]);

  const toggleFs = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await wrapRef.current?.requestFullscreen();
    } catch {
      setMsg('Fullscreen tidak didukung browser ini.');
    }
  };

  const toggleSpeaker = (id: string) => {
    setSelectedSpeakers((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((x) => x !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const selectAllSpeakers = () => {
    setSelectedSpeakers(EMPLOYEE_PROFILES.map((e) => e.id));
  };

  const selectOnlyAlex = () => {
    setSelectedSpeakers(['alex']);
  };

  const handleOpenMeetingOnline = () => {
    callMeeting('all');
    setMeetingOpen(true);
    setMsg('Meeting Online dimulai — tim AI menuju Meeting Room.');
  };

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    const text = prompt.trim();
    if (!text || aiReplying) return;
    setPrompt('');
    setMeetingOpen(true);
    await sendMeetingMessage(text, selectedSpeakers);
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
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className={cn(buttonCls, meetingOpen && 'border-brand text-brand')}
            onClick={() => setMeetingOpen(true)}
          >
            <Video className="h-4 w-4" /> Meeting Online
          </button>
          <button
            type="button"
            className={buttonCls}
            onClick={handleOpenMeetingOnline}
          >
            <Presentation className="h-4 w-4" /> Rapat semua
          </button>
          {meeting ? (
            <button type="button" className={cn(buttonCls, 'hover:border-red-500/60 hover:text-red-500')} onClick={endMeeting}>
              <Square className="h-3.5 w-3.5" /> Akhiri rapat
            </button>
          ) : null}
        </div>
      </div>

      <div
        ref={wrapRef}
        className="relative h-[calc(100dvh-230px)] min-h-[420px] overflow-hidden rounded-2xl border border-line bg-[#0b1020] md:h-[calc(100dvh-190px)]"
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

        {/* Modal Meeting Online dengan karakter visual & checklist multi-bicara */}
        <AnimatePresence>
          {meetingOpen ? (
            <motion.div
              key="meeting-online-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm md:p-5"
              onClick={() => setMeetingOpen(false)}
            >
              <motion.div
                key="meeting-online-card"
                initial={{ opacity: 0, scale: 0.95, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 14 }}
                transition={{ duration: 0.18 }}
                onClick={(e) => e.stopPropagation()}
                className="flex max-h-[88dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-line bg-panel text-ink shadow-2xl"
              >
                {/* Header Meeting Online */}
                <div className="flex items-center justify-between border-b border-line bg-panel2/80 px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/15 text-brand">
                      <Video className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 text-sm font-bold">
                        <span>Meeting Online</span>
                        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-500">
                          {selectedSpeakers.length} Peserta Aktif
                        </span>
                      </div>
                      <div className="text-[11px] text-muted">
                        {meeting ? `${meeting.title} · Sisa ${formatClock(meetingLeft)}` : 'Ruang Konferensi Virtual Kiranexa'}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Tutup Meeting Online"
                    onClick={() => setMeetingOpen(false)}
                    className="rounded-lg p-1.5 text-muted hover:bg-panel hover:text-ink"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Stage Video / Karakter & Checklist Peserta */}
                <div className="border-b border-line bg-[#0b1020]/95 px-4 py-3 text-slate-100">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                      <Users className="h-3.5 w-3.5 text-brand" />
                      <span>Pilih Peserta Bicara (Checklist Multi-Bicara):</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={selectAllSpeakers}
                        className="rounded-md border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[11px] font-medium text-slate-200 hover:border-brand"
                      >
                        Pilih Semua (10)
                      </button>
                      <button
                        type="button"
                        onClick={selectOnlyAlex}
                        className="rounded-md border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[11px] font-medium text-slate-200 hover:border-brand"
                      >
                        Hanya Alex
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                    {EMPLOYEE_PROFILES.map((emp) => {
                      const checked = selectedSpeakers.includes(emp.id);
                      const isSpeaking = replyingEmployeeId === emp.id;
                      return (
                        <button
                          key={emp.id}
                          type="button"
                          onClick={() => toggleSpeaker(emp.id)}
                          aria-pressed={checked}
                          className={cn(
                            'group relative flex flex-col items-center rounded-xl border p-2 text-center transition',
                            checked
                              ? 'border-brand bg-brand/15 shadow-sm'
                              : 'border-slate-800 bg-slate-900/60 opacity-65 hover:opacity-100',
                            isSpeaking && 'ring-2 ring-emerald-400',
                          )}
                        >
                          <span className="absolute right-1.5 top-1.5 text-brand">
                            {checked ? <CheckSquare className="h-3.5 w-3.5" /> : <Square className="h-3.5 w-3.5 text-slate-500" />}
                          </span>
                          <div
                            className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10"
                            style={{ backgroundColor: `${emp.accent}22` }}
                          >
                            <PixelAvatar sprite={emp.sprite} accent={emp.accent} size={40} />
                          </div>
                          <div className="mt-1.5 text-xs font-bold text-white">{emp.nickname}</div>
                          <div className="line-clamp-1 text-[10px] text-slate-400">{emp.position}</div>
                          {isSpeaking ? (
                            <span className="mt-1 rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-300">
                              Berbicara...
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Transkrip Diskusi Meeting Online */}
                <div className="flex-1 space-y-2.5 overflow-y-auto p-4 text-xs">
                  {meetingMessages.length === 0 ? (
                    <div className="rounded-xl border border-line bg-panel2 p-3.5 text-muted">
                      Centang satu atau beberapa karyawan di atas, lalu ketik topik rapat. Semua karyawan yang dicentang akan merespons secara bergantian.
                    </div>
                  ) : (
                    meetingMessages.map((m) => {
                      const senderProfile = m.sender !== 'owner' ? PROFILE_BY_ID[m.sender] : null;
                      return (
                        <div
                          key={m.id}
                          className={cn(
                            'flex items-start gap-2.5 rounded-xl px-3 py-2.5',
                            m.sender === 'owner'
                              ? 'ml-10 justify-end bg-brand/15 text-ink'
                              : 'mr-6 border border-line bg-panel2 text-ink',
                          )}
                        >
                          {senderProfile ? (
                            <div
                              className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line"
                              style={{ backgroundColor: `${senderProfile.accent}22` }}
                            >
                              <PixelAvatar sprite={senderProfile.sprite} accent={senderProfile.accent} size={28} />
                            </div>
                          ) : null}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2 text-[10px] text-muted">
                              <span className="font-bold text-ink">{m.senderName}</span>
                              <span>{formatTimeOnly(m.time)}</span>
                            </div>
                            <p className="mt-1 whitespace-pre-wrap leading-relaxed">{m.text}</p>
                          </div>
                        </div>
                      );
                    })
                  )}
                  {aiReplying && replyingEmployeeId ? (
                    <div className="text-[11px] italic text-brand">
                      {PROFILE_BY_ID[replyingEmployeeId]?.nickname ?? 'Karyawan AI'} sedang menanggapi...
                    </div>
                  ) : null}
                  <div ref={chatEndRef} />
                </div>

                {/* Input Pesan */}
                <form onSubmit={handleSend} className="border-t border-line bg-panel2/80 p-3">
                  <div className="mb-1.5 flex items-center justify-between text-[11px] text-muted">
                    <span>
                      Ditujukan ke:{' '}
                      <strong className="text-ink">
                        {selectedSpeakers.map((id) => PROFILE_BY_ID[id]?.nickname ?? id).join(', ')}
                      </strong>
                    </span>
                    <span>{selectedSpeakers.length > 1 ? 'Mode diskusi multi-karyawan aktif' : 'Mode 1-on-1'}</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      className={`${inputCls} py-2 text-xs`}
                      placeholder="Tulis arahan atau pertanyaan ke peserta meeting yang dicentang..."
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      disabled={aiReplying}
                    />
                    <button
                      type="submit"
                      disabled={aiReplying || !prompt.trim()}
                      aria-label="Kirim pesan meeting"
                      className="inline-flex items-center justify-center rounded-xl bg-brand px-4 py-2 text-xs font-bold text-white disabled:opacity-50 dark:text-slate-900"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div className="pointer-events-none absolute bottom-2 left-2 flex flex-col gap-1.5">
          {meeting ? (
            <button
              type="button"
              onClick={() => setMeetingOpen(true)}
              className="pointer-events-auto rounded-lg bg-violet-600/90 px-3 py-1.5 text-left text-xs font-semibold text-white hover:bg-violet-600"
            >
              Meeting Online: {meeting.title} - sisa {formatClock(meetingLeft)} (klik buka)
            </button>
          ) : null}
          {msg ? <div className="rounded-lg bg-slate-900/90 px-3 py-1.5 text-xs text-white">{msg}</div> : null}
          <div className="rounded-lg bg-[#0b1020]/70 px-2.5 py-1 text-[11px] text-slate-300">
            Aktif 24/7 · Roaming bebas · Seret = geser · Klik karakter = detail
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
              className="absolute bottom-0 right-0 top-14 z-30 w-full max-w-sm overflow-y-auto border-l border-line bg-panel/95 p-4 shadow-2xl backdrop-blur sm:top-14 sm:rounded-tl-2xl"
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

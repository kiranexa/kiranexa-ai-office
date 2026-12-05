'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { KeyRound, Lock, LogOut, ShieldCheck } from 'lucide-react';
import { useSimulationStore } from '@/store/simulation-store';
import { buttonCls, inputCls } from './ui';
import { WabClockBadge } from './SimControls';

export function OwnerSessionBadge() {
  const session = useSimulationStore((s) => s.ownerSession);
  const logoutOwner = useSimulationStore((s) => s.logoutOwner);
  if (!session.authenticated) return null;

  return (
    <div className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
      <ShieldCheck className="h-3.5 w-3.5" />
      <span>{session.label || 'Owner'}</span>
      <button
        type="button"
        onClick={logoutOwner}
        title="Keluar sesi owner"
        aria-label="Keluar sesi owner"
        className="ml-1 rounded p-0.5 hover:bg-emerald-500/20"
      >
        <LogOut className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function OwnerGate({ children }: { children: ReactNode }) {
  const hydrated = useSimulationStore((s) => s.hydrated);
  const session = useSimulationStore((s) => s.ownerSession);
  const loginPasscode = useSimulationStore((s) => s.loginOwnerPasscode);

  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!hydrated) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-bg p-6 text-sm text-muted">
        Memuat Kiranexa AI Office...
      </div>
    );
  }

  if (session.authenticated) {
    return <>{children}</>;
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = loginPasscode(passcode);
    if (!res.ok) setError(res.error ?? 'Passcode tidak valid.');
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-bg p-4 text-ink">
      <div className="w-full max-w-md rounded-3xl border border-line bg-panel p-6 shadow-2xl md:p-8">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
            <Lock className="h-3.5 w-3.5" /> Owner Passcode Gate
          </div>
          <WabClockBadge />
        </div>

        <h1 className="mt-4 text-2xl font-black tracking-tight">Kiranexa AI Office</h1>
        <p className="mt-1 text-sm text-muted">
          Masukkan passcode khusus owner untuk membuka workspace, tugas tim, dan live AI meeting.
        </p>

        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <label className="block text-xs font-medium text-muted">
            <span className="inline-flex items-center gap-1.5 text-ink">
              <KeyRound className="h-3.5 w-3.5 text-brand" /> Passcode Owner
            </span>
            <input
              type="password"
              className={`${inputCls} mt-1.5`}
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Masukkan passcode owner"
              autoComplete="current-password"
            />
          </label>

          {error ? (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-500">
              {error}
            </div>
          ) : null}

          <button type="submit" className={`${buttonCls} w-full justify-center bg-brand py-2.5 font-bold text-white hover:opacity-95 dark:text-slate-900`}>
            Masuk Workspace
          </button>
        </form>
      </div>
    </div>
  );
}

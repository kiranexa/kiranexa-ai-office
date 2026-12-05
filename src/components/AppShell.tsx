'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { Activity, Building2, LayoutDashboard, ListChecks, Settings, Sparkles, Users, X } from 'lucide-react';
import { useSimulationStore } from '@/store/simulation-store';
import { cn } from '@/lib/utils';
import { SimControls } from './SimControls';
import { OwnerGate, OwnerSessionBadge } from './OwnerGate';

const NAV = [
  { href: '/', label: 'Beranda', icon: Sparkles },
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/office', label: 'Virtual Office', icon: Building2 },
  { href: '/employees', label: 'Employees', icon: Users },
  { href: '/tasks', label: 'Tasks', icon: ListChecks },
  { href: '/activity', label: 'Activity Log', icon: Activity },
  { href: '/settings', label: 'Settings', icon: Settings },
];

const norm = (p: string) => p.replace(/\/+$/, '') || '/';

function Logo() {
  return (
    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-lg font-black text-white dark:text-slate-900">K</div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = norm(usePathname() ?? '/');
  const company = useSimulationStore((s) => s.settings.companyName);
  const notice = useSimulationStore((s) => s.storageNotice);
  const dismissNotice = useSimulationStore((s) => s.dismissNotice);
  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <OwnerGate>
      <div className="flex min-h-dvh">
        <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-line bg-panel p-4 md:flex">
          <Link href="/" className="mb-6 flex items-center gap-3">
            <Logo />
            <div className="leading-tight">
              <div className="text-sm font-bold">Kiranexa AI Office</div>
              <div className="text-[11px] text-muted">24/7 Virtual AI Workforce</div>
            </div>
          </Link>
          <nav className="flex flex-1 flex-col gap-1" aria-label="Navigasi utama">
            {NAV.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={isActive(href) ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition',
                  isActive(href) ? 'bg-brand/15 text-brand' : 'text-muted hover:bg-panel2 hover:text-ink',
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
          </nav>
          <div className="rounded-xl border border-line bg-panel2 p-3 text-xs">
            <div className="font-semibold">{company}</div>
            <div className="mt-1 text-muted">Operasional 24/7 · GMT+7 (WIB)</div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 border-b border-line bg-panel/90 px-4 py-2 backdrop-blur">
            <div className="flex items-center gap-2 md:hidden">
              <Logo />
              <span className="text-sm font-bold">Kiranexa AI Office</span>
            </div>
            <div className="hidden items-center gap-2 md:flex">
              <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-300">
                24/7 ACTIVE · GMT+7 WIB
              </span>
              <OwnerSessionBadge />
            </div>
            <SimControls />
          </header>
          {notice ? (
            <div className="flex items-center justify-between gap-2 border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs text-amber-600 dark:text-amber-300">
              <span>{notice}</span>
              <button type="button" onClick={dismissNotice} aria-label="Tutup pemberitahuan">
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : null}
          <main className="flex-1 p-4 pb-24 md:p-6 md:pb-6">{children}</main>
        </div>

        <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-7 border-t border-line bg-panel/95 backdrop-blur md:hidden" aria-label="Navigasi bawah">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-label={label}
              aria-current={isActive(href) ? 'page' : undefined}
              className={cn('flex flex-col items-center gap-0.5 py-2 text-[10px]', isActive(href) ? 'text-brand' : 'text-muted')}
            >
              <Icon className="h-5 w-5" />
            </Link>
          ))}
        </nav>
      </div>
    </OwnerGate>
  );
}

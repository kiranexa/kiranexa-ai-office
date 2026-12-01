import Link from 'next/link';
import { Activity, Building2, ListChecks, Users } from 'lucide-react';
import { SimulationBanner } from '@/components/ui';

const FEATURES = [
  { icon: Building2, title: 'Virtual Office 2D', text: 'Kantor pixel-art dengan 8 ruangan, kamera pan/zoom, dan karakter yang bergerak.' },
  { icon: Users, title: '10 Karyawan Virtual', text: 'CEO sampai Customer Support, masing-masing dengan profil, status, dan riwayat aktivitas.' },
  { icon: ListChecks, title: 'Tugas Simulasi', text: 'Buat dan assign tugas, lalu lihat karyawan berpikir, berjalan ke meja, bekerja, dan merayakan.' },
  { icon: Activity, title: 'Activity Log', text: 'Timeline aktivitas dengan filter karyawan, departemen, dan jenis kegiatan.' },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-4xl">
      <div className="rounded-3xl border border-line bg-gradient-to-br from-brand/15 via-panel to-brand2/10 p-8 md:p-12">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">Kiranexa Tech Solution</p>
        <h1 className="mt-2 text-4xl font-black tracking-tight md:text-5xl">Kiranexa AI Office</h1>
        <p className="mt-3 text-lg text-muted">Your Virtual AI Workforce</p>
        <p className="mt-4 max-w-xl text-sm text-muted">
          Simulasi kantor virtual 2D: lihat tim virtual Anda bergerak, bekerja, rapat, dan menyelesaikan tugas secara real-time di browser.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/office" className="rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white transition hover:opacity-90 dark:text-slate-900">
            Buka Virtual Office
          </Link>
          <Link href="/dashboard" className="rounded-xl border border-line bg-panel px-5 py-2.5 text-sm font-bold transition hover:border-brand/60">
            Lihat Dashboard
          </Link>
        </div>
      </div>
      <SimulationBanner className="mt-4" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-2xl border border-line bg-panel p-5">
            <Icon className="h-6 w-6 text-brand" />
            <h2 className="mt-3 font-bold">{title}</h2>
            <p className="mt-1 text-sm text-muted">{text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

import Link from 'next/link';
import { Activity, Building2, ListChecks, Users } from 'lucide-react';

const FEATURES = [
  { icon: Building2, title: 'Virtual Office 24/7 & Roaming', text: '8 ruangan interaktif dengan pergerakan bebas (meja, pantry, lounge, reception) dan jam real-time GMT+7 (WIB).' },
  { icon: Users, title: '10 Karyawan AI & Live Meeting', text: 'Panggil dan diskusi langsung dengan pegawai AI di ruang meeting, lengkap dengan profil dan riwayat aktivitas.' },
  { icon: ListChecks, title: 'Tugas Berjalan 24/7', text: 'Buat dan assign tugas tanpa batas jam kerja, lalu pantau eksekusi di kanvas maupun halaman tugas.' },
  { icon: Activity, title: 'Owner Gate & Activity Log', text: 'Akses workspace khusus owner serta timeline aktivitas lengkap lintas karyawan dan departemen.' },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-4xl">
      <div className="rounded-3xl border border-line bg-gradient-to-br from-brand/15 via-panel to-brand2/10 p-8 md:p-12">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">Kiranexa Tech Solusindo</p>
        <h1 className="mt-2 text-4xl font-black tracking-tight md:text-5xl">Kiranexa AI Office</h1>
        <p className="mt-3 text-lg text-muted">24/7 Virtual AI Workforce · GMT+7 (WIB)</p>
        <p className="mt-4 max-w-xl text-sm text-muted">
          Kantor virtual 2D untuk tim AI Anda: beroperasi 24/7 lintas tab, roaming bebas di dalam ruangan, serta siap berdiskusi langsung saat dipanggil di meeting.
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

import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <h1 className="text-3xl font-bold">404</h1>
      <p className="mt-2 text-muted">Halaman tidak ditemukan.</p>
      <Link href="/dashboard" className="mt-4 inline-block rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white dark:text-slate-900">
        Ke Dashboard
      </Link>
    </div>
  );
}

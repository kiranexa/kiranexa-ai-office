import type { NextConfig } from 'next';

/**
 * Konfigurasi static export untuk GitHub Pages.
 *
 * basePath = nama repository (project pages): https://kiranexa.github.io/kiranexa-ai-office/
 *  - `npm run dev`            -> basePath kosong (http://localhost:3000)
 *  - `npm run build` (prod)   -> basePath "/kiranexa-ai-office"
 *  - Override via env NEXT_PUBLIC_BASE_PATH:
 *      NEXT_PUBLIC_BASE_PATH=/nama-repo-lain   -> repo dengan nama lain
 *      NEXT_PUBLIC_BASE_PATH=/                 -> custom domain / user site (tanpa basePath)
 */
const REPO_NAME = 'kiranexa-ai-office';

function resolveBasePath(): string {
  const raw = process.env.NEXT_PUBLIC_BASE_PATH;
  if (raw === undefined || raw === '') {
    return process.env.NODE_ENV === 'production' ? `/${REPO_NAME}` : '';
  }
  if (raw === '/') return '';
  return raw.startsWith('/') ? raw.replace(/\/$/, '') : `/${raw.replace(/\/$/, '')}`;
}

const basePath = resolveBasePath();

const nextConfig: NextConfig = {
  output: 'export',
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;

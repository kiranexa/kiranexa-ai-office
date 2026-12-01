# Kiranexa AI Office

> **Your Virtual AI Workforce** - simulasi kantor virtual 2D untuk Kiranexa Tech Solution.

Versi 1.0 adalah **simulasi lokal**: 10 karyawan virtual bergerak, bekerja, rapat, dan menyelesaikan tugas simulasi.
**Tidak ada model AI sungguhan** yang berjalan dan tidak ada pekerjaan eksternal yang dieksekusi. Semua aktivitas diberi label simulasi.

- Target URL: <https://kiranexa.github.io/kiranexa-ai-office/>
- Repository baru & mandiri (tidak menyentuh repo website Kiranexa maupun School Management).

## Tech stack

Next.js (App Router, `output: 'export'`) - TypeScript - React - Tailwind CSS 3 - Phaser 3 - Framer Motion - Zustand - Lucide React - LocalStorage - GitHub Actions - GitHub Pages.

Tanpa API Routes, Server Actions, SSR, atau server Node.js. Semua aset (sprite, furnitur, suara) dibuat prosedural/orisinal - tanpa aset berhak cipta.

## Menjalankan lokal

```bash
npm install
npm run dev          # http://localhost:3000 (tanpa basePath)
npm run typecheck    # cek tipe
npm run build        # menghasilkan folder ./out (basePath /kiranexa-ai-office)
npm run preview      # serve ./out untuk uji statis
```

> Catatan: `npm run preview` menyajikan `out/` di root, sedangkan build produksi memakai basePath `/kiranexa-ai-office`.
> Untuk uji lokal build statis tanpa basePath: `NEXT_PUBLIC_BASE_PATH=/ npm run build && npm run preview`.

## Deploy ke GitHub Pages (cara cepat)

Prasyarat: `git` dan [GitHub CLI](https://cli.github.com/) (`gh auth login`).

```bash
./scripts/publish.sh            # default: kiranexa/kiranexa-ai-office
./scripts/publish.sh OWNER REPO # akun/nama repo lain
```

Script membuat repo, push `main`, dan mengaktifkan Pages dengan sumber **GitHub Actions**.

### Cara manual

1. Buat repository **kiranexa-ai-office** di GitHub, lalu:
   ```bash
   git init -b main && git add -A && git commit -m "Initial commit"
   git remote add origin https://github.com/kiranexa/kiranexa-ai-office.git
   git push -u origin main
   ```
2. Di GitHub: **Settings -> Pages -> Build and deployment -> Source: GitHub Actions**.
3. Workflow `.github/workflows/deploy.yml` otomatis: checkout -> setup Node -> `npm install` -> typecheck -> `npm run build` -> upload `out/` -> deploy.
4. Setelah hijau, buka <https://kiranexa.github.io/kiranexa-ai-office/>.

(Opsional) Setelah `npm install` pertama, commit `package-lock.json` lalu ganti `npm install` dengan `npm ci` di workflow agar build deterministik.

## Konfigurasi basePath

`next.config.ts` menentukan `basePath` otomatis:

| Kondisi | basePath |
| --- | --- |
| `npm run dev` | *(kosong)* |
| `npm run build` | `/kiranexa-ai-office` |
| `NEXT_PUBLIC_BASE_PATH=/nama-lain` | `/nama-lain` |
| `NEXT_PUBLIC_BASE_PATH=/` | *(kosong)* |

Jika nama repo berubah, ubah `REPO_NAME` di `next.config.ts` atau set repository variable `NEXT_PUBLIC_BASE_PATH` (Settings -> Secrets and variables -> Actions -> Variables).

### Custom domain

1. Set repository variable `NEXT_PUBLIC_BASE_PATH` = `/` (tanpa basePath).
2. Settings -> Pages -> Custom domain, isi domain, dan atur DNS (CNAME ke `kiranexa.github.io`).
3. Push ulang / jalankan workflow secara manual.

## Struktur proyek

```
src/app/            halaman: /, dashboard, office, employees, tasks, activity, settings
src/components/     UI React (shell, dashboard, employees, office, tasks)
src/game/           Phaser: scenes, characters, animations (sprite prosedural), config
src/lib/            employees, departments, tasks, office-layout, simulation-engine, storage, sound
src/store/          simulation-store (Zustand)
```

Arsitektur singkat:
- **Satu clock terpusat**: `SimulationProvider` menjalankan satu `requestAnimationFrame` -> `store.tick()` -> `engine.step()`. Pause menghentikan gerakan, progres tugas, dan animasi.
- **Phaser terisolasi dari React**: scene hanya *membaca* state runtime engine, dibuat di `useEffect` dan di-`destroy(true)` saat unmount.
- **Persistensi**: tugas, log, pengaturan, dan statistik di LocalStorage (`kiranexa-ai-office:v1`) dengan validasi dan penanganan data rusak.

## Fitur

Dashboard - Virtual Office (pan/zoom, klik karakter, navigasi ruangan, fullscreen, pause/resume, x1/x2/x4, speech bubble, status badge) - Employees - Tasks (buat, assign, prioritas, deadline, mulai, selesaikan, hapus) - Activity Log (filter) - Settings (kecepatan, suara, tema, nama perusahaan, reset).

## Keterbatasan

- Simulasi lokal; integrasi AI/backend adalah fase lanjutan.
- Karakter tidak menghindari tabrakan antar-karakter (jalur berbasis waypoint pintu/koridor).
- Layout mobile memakai kanvas yang bisa di-zoom/pan, bukan layout terpisah.

## Pengembangan lanjutan

Backend terpisah, Supabase, autentikasi, AI provider API, job queue, audit log, dan integrasi aman ke School Management melalui API berizin.
**Jangan menaruh secret/API key di frontend atau GitHub Pages.**

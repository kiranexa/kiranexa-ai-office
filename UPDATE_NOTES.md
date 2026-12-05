# Pembaruan `kiranexa-ai-office`

Isi paket pembaruan ini:
- `jobdesks/alex.md`: Jobdesk Alex sebagai Technical Lead & Product Strategist dengan gerbang pertanyaan 1 putaran, catatan panjang *Project Brief*, mitigasi risiko, *tech stack*, keamanan, dan template `.md`.
- `jobdesks/olivia.md`: Jobdesk Olivia untuk riset, penyusunan *checklist*/*deliverable*, dan kolaborasi `@mention` dengan Alex & Lucas.
- `jobdesks/lucas.md`: Jobdesk Lucas untuk implementasi, integrasi Supabase/Edge Function, stabilitas `typecheck`/`build`/QA, dan kolaborasi `@mention` dengan Olivia & Alex.
- `src/lib/status.ts`: Definisi `STATUS_LABEL`, `EmployeeStatus`, `STATUS_BADGE_CLASS`, dan `getStatusLabel`.
- `src/lib/runtime-config.ts`: Utilitas penyimpanan persisten konfigurasi Endpoint URL, Bearer Token, Anon Key, model per karyawan (`gemini-3.5-flash-lite`), dan *owner passcode*.

## Cara Menggunakan
1. Ekstrak file ZIP ke direktori root proyek `kiranexa-ai-office`.
2. Jalankan `npm run typecheck` dan `npm run build` untuk memastikan tidak ada regresi tipe data.
3. Commit dan *push* perubahan ke GitHub (`kiranexa-ai-office`).

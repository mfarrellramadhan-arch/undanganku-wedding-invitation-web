# Digital Wedding Invitation

Undangan pernikahan digital mobile-first untuk Raka & Nadya. Aplikasi ini menggunakan Next.js App Router, TypeScript, Tailwind CSS, Supabase PostgreSQL/Auth, dan pnpm.

## Prasyarat

- Node.js 20 atau lebih baru
- pnpm 11 atau lebih baru
- Project Supabase (untuk RSVP, buku tamu, dan dashboard admin)
- GitHub CLI (`gh`) bila ingin membuat pull request dari terminal

## Setup lokal

```bash
pnpm install
Copy-Item .env.example .env.local # PowerShell
# cp .env.example .env.local      # macOS/Linux
pnpm dev
```

Buka [http://localhost:3000](http://localhost:3000). Undangan dapat dipersonalisasi dengan `/?to=Budi%20Santoso`.

### Environment variables

Salin `.env.example` ke `.env.local`, lalu isi nilainya. Jangan pernah commit `.env`, `.env.local`, atau secret Supabase.

| Variable | Sisi | Keterangan |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Browser/server | Origin project Supabase, misalnya `https://project-ref.supabase.co` (bukan `/rest/v1`). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser/server | Publishable/anon key; akses tetap dibatasi RLS. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server saja | Secret untuk route RSVP/ucapan. Jangan gunakan prefix `NEXT_PUBLIC_` dan jangan import modul admin dari Client Component. |
| `NEXT_PUBLIC_SITE_URL` | Browser/server | URL canonical dan OpenGraph, misalnya `https://undangan.example.com`. |
| `NEXT_PUBLIC_APP_URL` | Server | Origin yang dipakai generator link admin; set ke URL deployment. |

`NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` boleh terlihat di browser menurut model keamanan Supabase. `SUPABASE_SERVICE_ROLE_KEY` tidak boleh masuk bundle, HTML, log, atau repository.

## Supabase dan migrasi

Install Supabase CLI sesuai dokumentasi resmi, login, lalu tautkan project:

```bash
supabase login
supabase link --project-ref <project-ref>
supabase db push
```

Migrasi di `supabase/migrations/` membuat tabel event, profil, jadwal, media, tamu, RSVP, ucapan, hadiah, storage bucket, index, trigger timestamp, dan RLS policy. Untuk local Supabase:

```bash
supabase start
supabase db reset
```

Buat user admin di Supabase Auth, lalu buat event dengan `created_by` sama dengan UUID user tersebut. RLS membatasi data admin ke event miliknya; data publik hanya boleh membaca event/content yang published dan ucapan yang approved. Setelah perubahan schema, jalankan `supabase db push` kembali dan verifikasi policy di Supabase Dashboard.

## Admin

`/admin` selalu mengarah ke `/admin/login` bila tidak ada session Supabase Auth. Setelah login, dashboard menyediakan ringkasan, pembuatan/nonaktifkan/hapus tamu, generator link, dan moderasi ucapan. Gunakan akun Auth khusus operator, password kuat, dan MFA bila tersedia.

## Quality checks

```bash
pnpm tsc --noEmit
pnpm lint
pnpm build
pnpm start
```

Sebelum merge, uji public flow pada mobile 390×844 dan desktop 1280×800: cover, buka undangan, Pasangan, Acara/countdown, Maps/Calendar, Galeri/lightbox, copy rekening/QRIS, RSVP, ucapan, `/api/og`, dan redirect `/admin`.

## Deployment ke Vercel

1. Import repository dan branch release ke Vercel.
2. Set semua variable pada **Project Settings → Environment Variables** untuk Preview dan Production. Isi `NEXT_PUBLIC_SITE_URL`/`NEXT_PUBLIC_APP_URL` dengan domain final.
3. Pastikan `SUPABASE_SERVICE_ROLE_KEY` hanya tersedia pada environment server Vercel; jangan menaruhnya di `NEXT_PUBLIC_*`.
4. Jalankan migrasi Supabase dari environment yang dipercaya (`supabase db push`), bukan dari client/browser.
5. Deploy, lalu smoke-test `/?to=Budi%20Santoso`, `/api/og?to=Budi%20Santoso`, RSVP/ucapan, dan `/admin`.
6. Konfigurasi custom domain, HTTPS, Supabase Auth redirect URL (`https://domain.example.com/**`), monitoring Vercel, dan backup database sesuai plan Supabase.

Vercel menjalankan `pnpm build` sebagai build command dan `pnpm start` hanya untuk verifikasi lokal. Jangan memasukkan `.env.local` ke artifact atau commit.

## Rollback dan operasi

- Rollback aplikasi dilakukan dari **Vercel → Deployments → Promote previous deployment**.
- Untuk perubahan schema, siapkan migrasi forward-compatible; backup database sebelum migrasi produksi dan jangan menghapus kolom dalam deploy yang sama dengan kode yang masih memakainya.
- Pantau build/deployment logs, error route `/api/*`, Supabase Auth/database logs, dan lonjakan 4xx/5xx. Jangan log isi pesan, nomor rekening, token, atau service-role key.
- Jika secret terpapar, revoke/rotate segera di Supabase dan Vercel, redeploy, lalu audit git history.

## Struktur penting

```text
app/                    # App Router, public invitation, admin, API routes
lib/supabase/           # client browser/server dan server-only admin client
supabase/migrations/    # schema, index, trigger, dan RLS
public/                 # aset yang memang dipakai production
.env.example            # template variable tanpa nilai secret
PRD.md                  # product requirements
AGENTS.md               # aturan kontribusi repository
```

# Blue's Team — Internal Management System

Aplikasi internal untuk manajemen Client EA, monitoring akun trading, keuangan perusahaan, dan dashboard analitik.

> **Status: Tahap 1–4 selesai** (dari 10 tahap roadmap). Lihat bagian "Roadmap" di bawah untuk apa yang sudah dan belum dibangun.

## Yang Sudah Dibangun (Tahap 1–4)

1. ✅ Inisialisasi Vite + React + TypeScript + Tailwind CSS
2. ✅ Konfigurasi Supabase Client + Auth Context (session, profile, RBAC helper `hasRole`)
3. ✅ Struktur folder enterprise lengkap (`src/{components,pages,hooks,services,lib,utils,types,context,routes,store,constants,styles}`)
4. ✅ Layout utama: Sidebar (collapsible, grouped menu, role-aware), Header (search, notification bell, theme toggle, user menu), Dashboard dengan Ringkasan Keuangan, Statistik Client, Statistik Trading (data real dari Supabase via TanStack Query)
5. ✅ Skema database Supabase **lengkap**: 13 tabel, RLS policies per role (owner/admin/staff), trigger auto-profile saat signup, trigger auto-log balance history, generated columns untuk profit & growth %

## Belum Dibangun (Tahap 5–10 — menyusul)

5. ⏳ CRUD lengkap modul Client EA (tabel, form tambah/edit, detail page, import Excel)
6. ⏳ Modul Keuangan penuh (Kas, Pemasukan, Pengeluaran, Transfer, kategori)
7. ⏳ Grafik Recharts (pemasukan/pengeluaran bulanan, pertumbuhan client & balance, broker terbanyak)
8. ⏳ Export PDF (jsPDF) / Excel (ExcelJS) / CSV untuk semua laporan
9. ⏳ Halaman User Management + penyempurnaan RLS
10. ⏳ Optimasi performa, error boundary, lazy loading final, polish animasi

Halaman-halaman tahap 5-9 saat ini masih berupa **placeholder** (agar routing & build tidak error), belum ada CRUD/data di dalamnya.

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Setup Supabase

1. Buat project baru di [supabase.com](https://supabase.com)
2. Buka **SQL Editor**, jalankan seluruh isi file `supabase/schema.sql`
3. Salin `.env.example` menjadi `.env`, isi dengan kredensial project Anda:

```bash
cp .env.example .env
```

```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=xxxxx
```

4. Buat user pertama lewat **Authentication > Users > Add User** di Supabase Dashboard
5. Jadikan owner lewat SQL Editor:

```sql
update profiles set role = 'owner' where email = 'email-anda@domain.com';
```

### 3. Jalankan development server

```bash
npm run dev
```

Buka `http://localhost:5173`, login dengan akun yang dibuat di langkah 4.

## Tech Stack

React 18 · Vite · TypeScript (strict) · Tailwind CSS · Supabase (Auth + Postgres + RLS) · React Router v6 · TanStack Query v5 · React Hook Form + Zod · Recharts · Framer Motion · Lucide Icons · jsPDF · ExcelJS · Day.js

## Struktur Folder

```
src/
├── components/{ui,layout,charts,tables,forms,common}
├── pages/{dashboard,clients,finance,reports,users,settings,auth}
├── hooks/           # custom hooks (useDashboardSummary, useTheme, dst)
├── services/        # kosong — akan diisi query/mutation Supabase per modul di tahap 5-6
├── lib/             # supabase client, cn() helper
├── utils/           # formatters (currency, date, percent)
├── types/           # tipe database
├── context/         # AuthContext (RBAC)
├── routes/          # ProtectedRoute
├── constants/       # navigation config
└── styles/          # globals.css (design tokens Apple-style)

supabase/
└── schema.sql        # skema lengkap: tabel, enum, trigger, RLS
```

## Desain

Warna: putih dominan, aksen biru `#2563EB`, dark mode via class strategy. Card `rounded-xl2` dengan shadow soft (`shadow-soft` / `shadow-soft-lg`), skeleton loading shimmer, animasi masuk halus via Framer Motion — mengikuti prinsip desain Apple: banyak whitespace, tipografi bersih, fokus pada konten.

## Lanjutan

Balas di percakapan yang sama dengan "lanjut tahap 5" (atau tahap mana pun) untuk melanjutkan pembangunan modul berikutnya secara bertahap.

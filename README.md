# Fokus Photo Rental

Website katalog dan booking rental kamera di Jakarta Selatan. Booking diteruskan ke WhatsApp admin.

> Status: Tahap 1 selesai (setup proyek dan desain dasar).

## Dokumen
- `PRD.md`: kebutuhan produk
- `AGENTS.md`: aturan untuk coding agent

## Stack
Next.js, TypeScript, Tailwind CSS, Supabase

## Menjalankan
1. Pasang Node.js versi LTS.
2. `npm install`
3. Buat proyek di Supabase, lalu jalankan SQL di `supabase/migrations/`.
4. Buat file `.env.local` (lihat contoh di `.env.example`):

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
NEXT_PUBLIC_WA_NUMBER=628xxxxxxxxxx
```

5. `npm run dev`, lalu buka http://localhost:3000

## Perintah
- `npm run dev`: jalankan server pengembangan
- `npm run lint`: cek linting ESLint
- `npm test`: jalankan unit test (Vitest)
- `npm run build`: build produksi

## Membuat akun admin
1. Matikan pendaftaran akun baru di pengaturan Auth Supabase.
2. Tambahkan pengguna di dashboard Supabase.
3. Masukkan ID pengguna tersebut ke tabel `admins`.
4. Login di `/admin/login`.

## Deploy
Netlify atau Cloudflare. Isi environment variable yang sama di pengaturan hosting.

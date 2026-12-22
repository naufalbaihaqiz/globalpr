# AGENTS.md

## Proyek
Website rental kamera Fokus Photo Rental. Baca `PRD.md` sebelum mengerjakan fitur apa pun.

## Stack
Next.js (App Router, versi stabil terbaru), TypeScript strict, Tailwind CSS, Supabase (Postgres, Auth, Storage). Gunakan npm.

## Perintah
- `npm run dev`
- `npm run lint`
- `npm run build`
- `npm test` (siapkan dengan Vitest)

## Struktur
- `app/` halaman
- `components/` komponen UI
- `lib/` klien Supabase, hitung harga, format pesan WA
- `supabase/migrations/` skema dan RLS
- `public/` logo dan aset

## Cara kerja
1. Jelaskan rencana singkat sebelum mengubah kode.
2. Kerjakan satu tahap, lalu tunggu persetujuan:
   1. Setup proyek dan desain dasar
   2. Skema database, RLS, data contoh
   3. Landing page dan katalog
   4. Booking dan WhatsApp
   5. Login dan halaman admin
   6. Pengecekan responsif dan build
3. Setelah tiap tahap, jalankan lint, test, dan build.

## Aturan
- Teks antarmuka berbahasa Indonesia; nama variabel dan file berbahasa Inggris.
- Ikuti desain di `PRD.md` bagian 8. Jangan menambah warna atau gradien.
- Logika harga hanya di satu tempat (`lib/pricing.ts`).
- Aktifkan RLS di semua tabel. Cek hak admin di server, bukan hanya di tampilan.
- Jangan commit `.env.local` atau memakai secret/service role key di kode browser.
- Jangan menambah fitur di luar `PRD.md` atau dependensi besar tanpa izin.
- Jika data belum ada (harga, alamat, nomor WA), pakai placeholder yang jelas dan beri tahu.

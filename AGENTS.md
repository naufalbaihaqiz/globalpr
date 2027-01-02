# AGENTS.md

## Proyek
Website rental kamera Fokus Rental Jakarta. Baca `PRD.md` sebelum mengerjakan fitur apa pun.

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
- Jika ada revisi, perbarui PRD.md (dan README.md bila perlu) sebelum mengubah kode, lalu tunggu persetujuan.
- Catat setiap revisi di bagian "Riwayat Perubahan" di akhir PRD.md: tanggal dan isi perubahan.
- Teks antarmuka berbahasa Indonesia; nama variabel dan file berbahasa Inggris.
- Ikuti desain di `PRD.md` bagian 8: konsep *Editorial Camera Showroom* dengan palet 6 nada **Midnight Slate** (`#06141B`, `#11212D`, `#253745`, `#4A5C6A`, `#9BA8AB`, `#CCD0CF`) di atas kanvas terang studio mist, logo resmi Fokus Rental Jakarta, foto produk berwarna penuh tanpa `grayscale`, dan hindari gaya template generik ("AI slop").
- Logika harga & validasi booking hanya di satu tempat (`lib/pricing.ts`): durasi inklusif tanpa batas maksimal hari, jam ambil/kembali khusus `07:00–22:00` WIB, dan estimasi harga normal `total (harga per hari x jumlah unit) x jumlah_hari` (promo diumumkan di beranda dan dikonfirmasi langsung oleh admin di WhatsApp).
- Jangan menampilkan nomor WhatsApp tujuan secara teks di halaman web; gunakan hanya di balik tautan `wa.me`.
- Web publik hanya melayani etalase & booking tamu (tanpa rute `/admin`, `/admin/login`, maupun tautan Login). Pengelolaan admin dilakukan di repositori Web Admin terpisah (`fokus-rental-admin`).
- Aktifkan RLS di semua tabel. Pastikan web publik hanya membaca data aktif.
- Jangan commit `.env.local` atau memakai secret/service role key di kode browser.
- Jangan menambah fitur di luar `PRD.md` atau dependensi besar tanpa izin.
- Jika data belum ada (harga, alamat, jam buka), pakai placeholder yang jelas dan beri tahu.

# PRD: Website Fokus Rental Jakarta

## 1. Ringkasan
Landing page dan katalog responsif untuk rental kamera dan perlengkapannya di Jakarta Selatan (**Fokus Rental Jakarta**). Pengunjung memilih barang dan tanggal, lalu diarahkan ke WhatsApp admin.

- Target pengguna: fotografer dan penyelenggara event
- Fokus layanan: unit terawat siap pakai, estimasi harga transparan tanpa akun pelanggan, konfirmasi cepat via WhatsApp
- Pengambilan: hanya di toko

## 2. Peran
- **Tamu:** tanpa login. Melihat katalog, memilih barang dan tanggal, lanjut ke WA.
- *(Pengelolaan katalog, stok, pesanan, pelanggan, jadwal, dan keuangan dilakukan melalui aplikasi **Web Admin terpisah** `fokus-rental-admin` yang berbagi database Supabase yang sama.)*

## 3. Halaman & Navigasi
Navigasi utama (navbar) memuat tautan publik: **Beranda** (`/`), **Katalog** (`/katalog`), dan **Booking** (`/booking`) tanpa tautan login admin.

| Rute | Isi |
|---|---|
| `/` | Hero, keunggulan layanan, barang unggulan, cara sewa, lokasi, kontak (tombol WA tanpa menampilkan nomor telepon) |
| `/katalog` | Daftar barang, filter kategori, pencarian nama |
| `/booking` | Barang terpilih, tanggal mulai dan selesai, estimasi harga, tombol WA |

## 4. Aturan booking
- Bisa memilih beberapa barang, dengan jumlah per barang dari 1 sampai stoknya.
- Stok adalah jumlah unit yang dimiliki, bukan sisa per tanggal. Ketersediaan tanggal dikonfirmasi admin di WA.
- Barang berstok 0 tampil "Stok habis" dan tidak bisa dipilih.
- Jika stok berkurang, jumlah di pilihan tersimpan ikut disesuaikan.
- Pilihan tetap tersimpan saat halaman dimuat ulang (localStorage).
- Tanggal dihitung inklusif: 5-7 Januari = 3 hari. Tanggal sama = 1 hari.
- Tanggal mulai tidak boleh sebelum hari ini (zona Asia/Jakarta). Tanggal selesai tidak boleh sebelum tanggal mulai.
- Tidak ada pilihan jam.

## 5. Harga
Tidak ada promo atau diskon durasi.

`estimasi = total (harga per hari x jumlah unit) x jumlah_hari`

Harga dalam Rupiah dan diberi label "estimasi".

## 6. Pesan WhatsApp
Tombol membuka `https://wa.me/<nomor>?text=<pesan ter-encode>`. Nomor WhatsApp tujuan disimpan di konfigurasi (`NEXT_PUBLIC_WA_NUMBER`) dan **tidak ditampilkan sebagai teks di halaman website**.

```
Halo admin, saya mau sewa:
- {nama barang} x{jumlah} (Rp{harga}/hari per unit)

Tanggal: {mulai} - {selesai} ({n} hari)
Estimasi total: Rp{total}
```

Syarat, jam ambil, dan pembayaran dibahas admin di chat.

## 7. Data (Supabase)
Skema dasar bersama (`supabase/migrations/202612220001_initial_schema_and_rls.sql`) digunakan bersama oleh web publik (`globalpr`) dan Web Admin (`fokus-rental-admin`):
- `categories`: id, name, slug
- `items`: id, category_id, name, description, price_per_day (integer), stock (integer, minimal 0), image_path, is_active, is_featured, created_at
- `admins`: user_id (mengacu ke auth.users)
- Storage bucket `item-images`

Keamanan (RLS wajib aktif):
- Web publik hanya membaca kategori dan barang yang aktif (`is_active = true`).
- Penulisan data dan foto hanya dilakukan melalui Web Admin terpisah oleh pengguna yang terdaftar di `admins`.
- Tidak ada pendaftaran akun dari web. Admin dibuat manual di Supabase.

## 8. Desain
- **Konsep Editorial Camera Showroom (*Midnight Slate & Studio Mist*):** terinspirasi dari panggung produk kamera bergaya showroom minimalis yang bersih, elegan, dan menonjolkan fisik kamera serta perlengkapan.
- **Identitas brand:** menggunakan logo resmi **Fokus Rental Jakarta** (`FOKUS RENTAL JAKARTA`) di navbar minimalis dan footer.
- **Palet warna 6 nada Midnight Slate:**
  - `#06141B` — teks judul utama, kontras tertinggi, dan aksen terdalam.
  - `#11212D` — tombol aksi utama (`CTA`), latar blok sorotan gelap, dan state aktif.
  - `#253745` — aksen sekunder, border aktif, hover tombol sekunder, dan badge penekanan.
  - `#4A5C6A` — teks isi sekunder, deskripsi barang, dan ikon netral.
  - `#9BA8AB` — label kategori ringan, indikator slide, garis tipis, dan metadata.
  - `#CCD0CF` — pembatas lembut dan panggung foto *studio mist* (dipadukan dengan kanvas terang `#F4F6F6` dan kartu `#FFFFFF` agar produk tampil lapang).
  - Warna semantik fungsional tetap digunakan seperlunya: hijau `#15803D` untuk status stok tersedia & tombol WhatsApp, merah `#B91C1C` untuk status "Stok habis" & pesan error.
- **Konsep Layout Editorial Modern (berpalet Midnight Slate):**
  - **Navbar Pill Minimalis:** logo resmi di kiri, navigasi kapsul (`Beranda`, `Katalog`, `Booking`) di tengah dengan pill aktif `#11212D`, serta pintasan pencarian & tas booking di kanan.
  - **Hero Banner Fotografi Full-Bleed:** visual kamera studio berlatar gradasi atmosfer *Midnight Slate* (`#06141B`–`#253745`), judul tegas + tombol kapsul CTA putih berikon panah gelap, serta kartu ringkasan katalog mengambang di kanan bawah.
  - **Pita Merek Kamera Berjalan (*Brand Marquee*):** deretan merek perlengkapan fotografi/videografi (Sony, Canon, Nikon, Fujifilm, Sigma, Tamron, Godox, Aputure, DJI, Rode, Sennheiser, Manfrotto) bergerak mulus secara horizontal dengan *pause on hover* dan dukungan `prefers-reduced-motion`.
  - **Bento Keunggulan 3 Kolom & Split Alur Sewa 2 Kolom:** kombinasi kartu terang, kartu visual fotografi, dan kartu gelap `#11212D` berilustrasi grafik batang bersih, diikuti daftar alur sewa berpanah `↗` dan grid barang unggulan langsung dari Supabase.
- **Foto produk tampil berwarna penuh** (tanpa filter `grayscale`) di atas panggung *studio mist* agar kamera, lensa, dan lighting terlihat nyata dan menarik.
- **Tipografi:** Montserrat (judul & angka harga `tabular-nums`), Inter (isi & formulir).
- **Gaya modern non-AI-slop:** sudut membulat rapi, bayangan lembut, ruang kosong lega, hierarki visual kuat, tanpa dekorasi klise atau teks filler generik.
- Mobile-first, rapi mulai lebar 360px hingga desktop lebar.

## 9. Di luar versi pertama
Promo/diskon durasi, status "sudah dibooking", sisa stok per tanggal di sisi publik, pembayaran online, akun pelanggan, pengantaran.

## 10. Kriteria selesai
- [x] Tamu bisa memilih beberapa barang dan tanggal, lalu WA terbuka dengan pesan yang benar (tanpa menampilkan nomor WA di UI)
- [x] Jumlah yang dipilih tidak bisa melebihi stok
- [x] Perhitungan harga dan durasi inklusif benar (tanpa promo) dan punya unit test
- [x] Web publik hanya menyediakan akses baca katalog & booking tanpa rute `/admin`, `/admin/login`, maupun tautan Login
- [x] Perubahan barang, stok, dan foto dari Web Admin terpisah (`fokus-rental-admin`) langsung tampil di katalog publik
- [x] Logo resmi Fokus Rental Jakarta terpasang dengan desain Editorial Modern berpalet Midnight Slate (`#06141B`–`#CCD0CF`) + pita merek kamera berjalan yang rapi di HP, tablet, dan desktop
- [x] `npm run build` berhasil tanpa error

## 11. Data yang masih perlu diisi
Nomor WA admin (di environment variable, tidak ditampilkan di web), alamat toko, jam buka, daftar barang beserta harga, stok, dan foto asli.

## Riwayat Perubahan
- **2026-12-23:** Dokumen PRD awal dibuat.
- **2026-12-23:** Menambahkan kolom dan aturan `stock` per barang, jumlah unit 1 s.d. stok, label "Stok habis" saat stok 0, serta format pesan WA dengan `x{jumlah}`.
- **2026-12-24:** Menghapus promo/diskon durasi, menambahkan tautan Login di navbar, menyembunyikan nomor WhatsApp tujuan dari tampilan web, melengkapi spesifikasi komponen form login standar, dan memperbarui arahan desain monokrom editorial modern (non-AI-slop).
- **2026-12-24:** Mengganti arah desain dari monokrom menjadi desain modern berwarna serta mengadopsi logo resmi terbaru **Fokus Rental Jakarta**.
- **2026-12-24:** Mengubah aksen utama dari oranye menjadi biru modern (`#2563EB`) dan menghilangkan seluruh kombinasi blok warna hitam di halaman web.
- **2026-12-31:** Menghapus rute `/admin`, `/admin/login`, serta tautan Login di navbar dan footer dari web publik karena pengelolaan operasional dipindahkan ke aplikasi Web Admin terpisah (`fokus-rental-admin`).
- **2027-01-01:** Memperbarui sistem warna web publik menjadi palet 6 nada *Midnight Slate & Studio Mist* (`#06141B`, `#11212D`, `#253745`, `#4A5C6A`, `#9BA8AB`, `#CCD0CF`) serta mengadopsi konsep *Editorial Camera Showroom* dengan hero showcase produk interaktif.
- **2027-01-01:** Memperbarui layout beranda mengikuti konsep editorial modern (hero banner fotografi full-bleed dengan kartu sorotan mengambang, bento 3 kolom keunggulan, split alur sewa 2 kolom) sambil mempertahankan palet *Midnight Slate* dan menambahkan pita merek kamera berjalan (*brand marquee*).

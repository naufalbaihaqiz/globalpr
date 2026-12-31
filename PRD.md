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
- **Bukan monokrom dan tanpa kombinasi blok hitam:** desain modern, terang, bersih, dan segar bernuansa biru-putih.
- **Identitas brand:** menggunakan logo resmi **Fokus Rental Jakarta** (`FOKUS RENTAL JAKARTA`) di navbar dan footer terang.
- **Palet warna modern biru-putih:**
  - Latar utama terang `#F8FAFC`, permukaan kartu `#FFFFFF`, permukaan lembut `#F1F5F9` (tanpa blok latar hitam).
  - Teks utama navy-slate `#0F172A`, teks sekunder `#475569`, garis tipis `#E2E8F0`.
  - Aksen utama **Biru Modern `#2563EB`** (hover `#1D4ED8`, tint lembut `#EFF6FF`, border `#BFDBFE`) untuk tombol aksi utama, kartu sorotan, dan navigasi aktif.
  - Warna semantik fungsional: hijau `#15803D` (tint `#F0FDF4`) untuk status stok tersedia & tombol aksi WhatsApp, merah `#B91C1C` (tint `#FEF2F2`) untuk status "Stok habis" & pesan error.
- **Foto produk tampil berwarna penuh** (tanpa filter `grayscale`) agar kamera, lensa, dan perlengkapan terlihat hidup dan menarik.
- **Tipografi:** Montserrat (judul), Inter (isi).
- **Gaya modern non-AI-slop:** sudut membulat rapi, bayangan kartu halus (*subtle elevation*), ruang kosong lega, hierarki visual tegas, tanpa dekorasi klise atau teks filler generik.
- Mobile-first, nyaman mulai lebar 360px.

## 9. Di luar versi pertama
Promo/diskon durasi, status "sudah dibooking", sisa stok per tanggal di sisi publik, pembayaran online, akun pelanggan, pengantaran.

## 10. Kriteria selesai
- [x] Tamu bisa memilih beberapa barang dan tanggal, lalu WA terbuka dengan pesan yang benar (tanpa menampilkan nomor WA di UI)
- [x] Jumlah yang dipilih tidak bisa melebihi stok
- [x] Perhitungan harga dan durasi inklusif benar (tanpa promo) dan punya unit test
- [x] Web publik hanya menyediakan akses baca katalog & booking tanpa rute `/admin`, `/admin/login`, maupun tautan Login
- [x] Perubahan barang, stok, dan foto dari Web Admin terpisah (`fokus-rental-admin`) langsung tampil di katalog publik
- [x] Logo resmi Fokus Rental Jakarta terpasang dan tampilan modern berwarna biru-putih (non-monokrom, tanpa blok hitam, non-AI-slop) rapi di HP, tablet, dan desktop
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

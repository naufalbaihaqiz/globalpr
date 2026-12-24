# PRD: Website Fokus Photo Rental

## 1. Ringkasan
Landing page dan katalog responsif untuk rental kamera dan perlengkapannya di Jakarta Selatan. Pengunjung memilih barang dan tanggal, lalu diarahkan ke WhatsApp admin.

- Target pengguna: fotografer dan penyelenggara event
- Fokus layanan: unit terawat siap pakai, estimasi harga transparan tanpa akun pelanggan, konfirmasi cepat via WhatsApp
- Pengambilan: hanya di toko

## 2. Peran
- **Tamu:** tanpa login. Melihat katalog, memilih barang dan tanggal, lanjut ke WA.
- **Admin:** login untuk mengelola kategori dan barang.

## 3. Halaman & Navigasi
Navigasi utama (navbar) memuat tautan: **Beranda** (`/`), **Katalog** (`/katalog`), **Booking** (`/booking`), dan **Login** (`/admin/login`) agar akses admin mudah tanpa perlu mengubah URL manual di address bar.

| Rute | Isi |
|---|---|
| `/` | Hero, keunggulan layanan, barang unggulan, cara sewa, lokasi, kontak (tombol WA tanpa menampilkan nomor telepon) |
| `/katalog` | Daftar barang, filter kategori, pencarian nama |
| `/booking` | Barang terpilih, tanggal mulai dan selesai, estimasi harga, tombol WA |
| `/admin/login` | Form login standar (email, password dengan tombol tampilkan/sembunyikan, opsi "Ingat email saya", validasi & status loading; tanpa pendaftaran akun) |
| `/admin` | Tambah, ubah, hapus barang dan kategori, unggah foto, isi stok, atur aktif/nonaktif dan unggulan |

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
- `categories`: id, name, slug
- `items`: id, category_id, name, description, price_per_day (integer), stock (integer, minimal 0), image_path, is_active, is_featured, created_at
- `admins`: user_id (mengacu ke auth.users)
- Storage bucket `item-images`

Keamanan (RLS wajib aktif):
- Publik hanya bisa membaca kategori dan barang yang aktif.
- Hanya pengguna yang terdaftar di `admins` yang bisa menulis data dan foto.
- Tidak ada pendaftaran akun dari web. Admin dibuat manual di Supabase.

## 8. Desain
- Monokrom mengikuti logo: latar `#FFFFFF`, teks `#111111`, sekunder `#555555`, garis `#E5E5E5`
- Tombol utama hitam (`#111111`) dengan teks putih (`#FFFFFF`); tanpa warna tambahan maupun gradien
- Font: Montserrat (judul), Inter (isi)
- Gaya editorial studio fotografi modern — bersih, terstruktur, banyak ruang kosong, foto produk jadi fokus utama
- Hindari kesan generik / "AI slop": hindari kotak-kotak kartu seragam berulang, pill/dot dekoratif klise, ikon hiasan berlebihan, dan kalimat filler generik; gunakan hierarki tipografi yang tegas, grid editorial yang rapi, dan teks ringkas yang fungsional
- Mobile-first, nyaman mulai lebar 360px

## 9. Di luar versi pertama
Promo/diskon durasi, status "sudah dibooking", sisa stok per tanggal, denda telat, pembayaran online, akun pelanggan, pengantaran.

## 10. Kriteria selesai
- [ ] Tamu bisa memilih beberapa barang dan tanggal, lalu WA terbuka dengan pesan yang benar (tanpa menampilkan nomor WA di UI)
- [ ] Jumlah yang dipilih tidak bisa melebihi stok
- [ ] Perhitungan harga dan durasi inklusif benar (tanpa promo) dan punya unit test
- [ ] Tautan Login tersedia di navbar dan form `/admin/login` memiliki komponen login standar
- [ ] Admin bisa mengelola barang dan foto, perubahan tampil di katalog
- [ ] Tamu tidak bisa membuka `/admin` atau mengubah data
- [ ] Tampilan modern, bersih (non-AI-slop), dan rapi di HP, tablet, dan desktop
- [ ] `npm run build` berhasil tanpa error

## 11. Data yang masih perlu diisi
Nomor WA admin (di environment variable, tidak ditampilkan di web), alamat toko, jam buka, daftar barang beserta harga, stok, dan foto, file logo.

## Riwayat Perubahan
- **2026-12-23:** Dokumen PRD awal dibuat.
- **2026-12-23:** Menambahkan kolom dan aturan `stock` per barang, jumlah unit 1 s.d. stok, label "Stok habis" saat stok 0, serta format pesan WA dengan `x{jumlah}`.
- **2026-12-24:** Menghapus promo/diskon durasi, menambahkan tautan Login di navbar, menyembunyikan nomor WhatsApp tujuan dari tampilan web, melengkapi spesifikasi komponen form login standar, dan memperbarui arahan desain monokrom editorial modern (non-AI-slop).

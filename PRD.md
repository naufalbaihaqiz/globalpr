# PRD: Website Fokus Rental Jakarta

## 1. Ringkasan
Landing page dan katalog responsif untuk rental kamera dan perlengkapannya di Jakarta Selatan (**Fokus Rental Jakarta**). Pengunjung memilih barang, mengisi form sewa lengkap (nama, tanggal, jam ambil/kembali, dan keperluan), lalu langsung diarahkan ke WhatsApp admin.

- Target pengguna: fotografer dan penyelenggara event
- Fokus layanan: unit terawat siap pakai, estimasi harga transparan tanpa akun pelanggan, konfirmasi cepat via WhatsApp
- Pengambilan & pengantaran: bisa diambil langsung di toko atau diantar apabila kurir tersedia (dikonfirmasi bersama admin via WhatsApp)

## 2. Peran
- **Tamu:** tanpa login. Melihat katalog, memilih barang, mengisi Form Sewa, lalu lanjut ke WhatsApp admin.
- *(Pengelolaan katalog, stok, pesanan, pelanggan, jadwal, dan keuangan dilakukan melalui aplikasi **Web Admin terpisah** `fokus-rental-admin` yang berbagi database Supabase yang sama.)*

## 3. Halaman & Navigasi
Navigasi utama (navbar) memuat tautan publik: **Beranda** (`/`), **Katalog** (`/katalog`), dan **Booking** (`/booking`) tanpa tautan login admin.

| Rute | Isi |
|---|---|
| `/` | Hero fotografi, pita merek kamera berjalan (*Brand Marquee*), pengumuman promo *"Sewa 2 Hari, Gratis Tambahan 1 Hari"*, bento keunggulan layanan, alur sewa, barang unggulan, lokasi toko (alamat lengkap + Google Maps), kontak WA (tanpa menampilkan nomor telepon) |
| `/katalog` | Daftar barang, filter kategori, pencarian nama |
| `/booking` | Barang terpilih, **Form Sewa** (Nama Lengkap, Tanggal & Jam Pengambilan `07:00–22:00`, Tanggal & Jam Pengembalian `07:00–22:00`, Keperluan sewa), estimasi harga normal, tombol **"Tanya Ketersediaan Alat ke Admin"** langsung ke WA |

## 4. Aturan booking
- Bisa memilih beberapa barang, dengan jumlah per barang dari 1 sampai stoknya.
- Stok adalah jumlah unit yang dimiliki, bukan sisa per tanggal. Ketersediaan tanggal dikonfirmasi admin di WA.
- Barang berstok 0 tampil "Stok habis" dan tidak bisa dipilih.
- Jika stok berkurang, jumlah di pilihan tersimpan ikut disesuaikan.
- Pilihan barang dan isian form tetap tersimpan saat halaman dimuat ulang (`localStorage`).
- Tanggal dihitung inklusif: 5-7 Januari = 3 hari. Tanggal sama = 1 hari.
- Tanggal mulai tidak boleh sebelum hari ini (zona `Asia/Jakarta`). Tanggal selesai tidak boleh sebelum tanggal mulai (tanpa batas maksimal hari sewa di form web).
- **Jam pengambilan & jam pengembalian** wajib dipilih pada rentang operasional toko **`07:00` – `22:00` WIB** (interval 30 menit). Jika tanggal pengambilan sama dengan tanggal pengembalian, jam pengembalian harus setelah jam pengambilan.
- **Nama Lengkap** dan **Keperluan sewa untuk** wajib diisi sebelum tombol WhatsApp aktif.

## 5. Harga & Promo
Perhitungan estimasi harga di web tetap berjalan **normal** tanpa pemotongan promo otomatis:

`estimasi = total (harga per hari x jumlah unit) x jumlah_hari`

- Harga ditampilkan dalam Rupiah dan diberi label "estimasi".
- Halaman depan menampilkan **pengumuman promo**: *"Sewa 2 Hari, Gratis Tambahan 1 Hari"*; penerapan dan penyesuaian potongan promo dihitung serta dikonfirmasi langsung oleh admin di WhatsApp.

## 6. Pesan WhatsApp
Tombol utama pada halaman `/booking` bertuliskan **"Tanya Ketersediaan Alat ke Admin"** dan membuka `https://wa.me/<nomor>?text=<pesan ter-encode>`. Nomor WhatsApp tujuan disimpan di konfigurasi (`NEXT_PUBLIC_WA_NUMBER`) dan **tidak ditampilkan sebagai teks di halaman website**.

Format pesan WhatsApp yang dirapikan:

```
Halo Admin *Fokus Rental Jakarta*, saya ingin menanyakan ketersediaan alat dengan detail berikut:

*FORM SEWA*
────────────────────
*Nama Lengkap :* {nama lengkap}
*Unit yang disewa :*
• {nama barang} ×{jumlah} ({Rp}/hari)

*Tanggal Pengambilan :* {tanggal mulai}
*Jam Pengambilan :* {jam ambil} WIB

*Tanggal Pengembalian :* {tanggal selesai}
*Jam Pengembalian :* {jam kembali} WIB

*Keperluan Sewa untuk :* {keperluan}
────────────────────
*Durasi Sewa :* {n} hari
*Estimasi Total :* *{Rp}* _(tarif normal)_

Mohon info ketersediaan unit dan konfirmasi promo ya Admin. Terima kasih!
```

Syarat, promo, ketersediaan tanggal, dan pembayaran dikonfirmasi admin di chat WhatsApp.

## 7. Data (Supabase)
Skema dasar bersama (`supabase/migrations/202612220001_initial_schema_and_rls.sql`) digunakan bersama oleh web publik (`globalpr`) dan Web Admin (`fokus-rental-admin`):
- `categories`: id, name, slug — menggunakan 9 kategori riil yang dinormalisasi (`Kamera`, `Kamera + Lensa`, `Lensa`, `Flash`, `Lighting`, `Microphone`, `Battery`, `Card`, `Alat`)
- `items`: id, category_id, name, description, price_per_day (integer), stock (integer, minimal 0), image_path, is_active, is_featured, created_at — menggunakan 28 produk riil toko (menggantikan seluruh data contoh lama)
- `admins`: user_id (mengacu ke auth.users)
- Storage bucket `item-images`

Keamanan (RLS wajib aktif):
- Web publik hanya membaca kategori dan barang yang aktif (`is_active = true`).
- Penulisan data dan foto hanya dilakukan melalui Web Admin terpisah oleh pengguna yang terdaftar di `admins`.
- Tidak ada pendaftaran akun dari web. Admin dibuat manual di Supabase.

## 8. Desain
- **Konsep Editorial Modern (*Midnight Slate & Studio Mist*):** terinspirasi dari layout editorial bersih dengan hero fotografi full-bleed, kartu sorotan mengambang, bento 3 kolom, dan split 2 kolom.
- **Identitas brand:** menggunakan logo resmi **Fokus Rental Jakarta** (`FOKUS RENTAL JAKARTA`) di navbar kapsul dan footer.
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
  - **Banner Pengumuman Promo:** pita pengumuman *"Sewa 2 Hari, Gratis Tambahan 1 Hari"* (promo dikonfirmasi admin di WhatsApp) di beranda.
  - **Bento Keunggulan 3 Kolom & Split Alur Sewa 2 Kolom:** kombinasi kartu terang, kartu visual fotografi, dan kartu gelap `#11212D` berilustrasi grafik batang bersih, diikuti daftar alur sewa berpanah `↗` dan grid barang unggulan langsung dari Supabase.
- **Foto produk tampil berwarna penuh** (tanpa filter `grayscale`) di atas panggung *studio mist* agar kamera, lensa, dan lighting terlihat nyata dan menarik.
- **Tipografi:** Montserrat (judul & angka harga `tabular-nums`), Inter (isi & formulir).
- **Gaya modern non-AI-slop:** sudut membulat rapi, bayangan lembut, ruang kosong lega, hierarki visual kuat, tanpa dekorasi klise atau teks filler generik.
- Mobile-first, rapi mulai lebar 360px hingga desktop lebar.

## 9. Di luar versi pertama
Perhitungan diskon promo otomatis di web publik, status "sudah dibooking", sisa stok per tanggal di sisi publik, pembayaran online, akun pelanggan, pemesanan kurir otomatis di web (pengantaran tetap bisa ditanyakan langsung ke admin via WhatsApp jika kurir tersedia).

## 10. Kriteria selesai
- [x] Tamu bisa memilih beberapa barang, mengisi Form Sewa lengkap (nama, tanggal tanpa batas maksimal hari, jam `07:00–22:00`, keperluan), lalu WA terbuka dengan format `*FORM SEWA*` yang rapi (tanpa menampilkan nomor WA di UI)
- [x] Jumlah yang dipilih tidak bisa melebihi stok
- [x] Validasi tanggal inklusif, jam `07:00–22:00`, format pesan WhatsApp, dan perhitungan estimasi normal memiliki unit test
- [x] Pengumuman promo *"Sewa 2 Hari, Gratis Tambahan 1 Hari"* tampil di beranda, serta alamat resmi Mampang Prapatan + tautan Google Maps tampil di Lokasi & Footer
- [x] Katalog produk & kategori menggunakan 28 produk riil & 9 kategori riil (menggantikan data contoh lama di seed, fallback, dan skrip SQL Supabase)
- [x] Web publik hanya menyediakan akses baca katalog & booking tanpa rute `/admin`, `/admin/login`, maupun tautan Login
- [x] Perubahan barang, stok, dan foto dari Web Admin terpisah (`fokus-rental-admin`) langsung tampil di katalog publik
- [x] Logo resmi Fokus Rental Jakarta terpasang dengan desain Editorial Modern berpalet Midnight Slate (`#06141B`–`#CCD0CF`) + pita merek kamera berjalan yang rapi di HP, tablet, dan desktop
- [x] `npm run build` berhasil tanpa error

## 11. Data toko
- **Alamat:** Jl. Mampang Prapatan X No.23f, RT.7/RW.1, Tegal Parang, Kec. Mampang Prapatan, Kota Jakarta Selatan, DKI Jakarta 12760 (`https://maps.app.goo.gl/JP3L47QNQaxBjJN59?g_st=ac`)
- **Jam buka:** Senin–Minggu, 07.00–22.00 WIB
- **Nomor WA admin:** disimpan di konfigurasi (`NEXT_PUBLIC_WA_NUMBER`), tidak ditampilkan sebagai teks di halaman web.

## Riwayat Perubahan
- **2026-12-23:** Dokumen PRD awal dibuat.
- **2026-12-23:** Menambahkan kolom dan aturan `stock` per barang, jumlah unit 1 s.d. stok, label "Stok habis" saat stok 0, serta format pesan WA dengan `x{jumlah}`.
- **2026-12-24:** Menghapus promo/diskon durasi, menambahkan tautan Login di navbar, menyembunyikan nomor WhatsApp tujuan dari tampilan web, melengkapi spesifikasi komponen form login standar, dan memperbarui arahan desain monokrom editorial modern (non-AI-slop).
- **2026-12-24:** Mengganti arah desain dari monokrom menjadi desain modern berwarna serta mengadopsi logo resmi terbaru **Fokus Rental Jakarta**.
- **2026-12-24:** Mengubah aksen utama dari oranye menjadi biru modern (`#2563EB`) dan menghilangkan seluruh kombinasi blok warna hitam di halaman web.
- **2026-12-31:** Menghapus rute `/admin`, `/admin/login`, serta tautan Login di navbar dan footer dari web publik karena pengelolaan operasional dipindahkan ke aplikasi Web Admin terpisah (`fokus-rental-admin`).
- **2027-01-01:** Memperbarui sistem warna web publik menjadi palet 6 nada *Midnight Slate & Studio Mist* (`#06141B`, `#11212D`, `#253745`, `#4A5C6A`, `#9BA8AB`, `#CCD0CF`) serta mengadopsi konsep *Editorial Camera Showroom* dengan hero showcase produk interaktif.
- **2027-01-01:** Memperbarui layout beranda mengikuti konsep editorial modern (hero banner fotografi full-bleed dengan kartu sorotan mengambang, bento 3 kolom keunggulan, split alur sewa 2 kolom) sambil mempertahankan palet *Midnight Slate* dan menambahkan pita merek kamera berjalan (*brand marquee*).
- **2027-01-01:** Menambahkan batas maksimal sewa 6 hari, banner pengumuman promo *"Sewa 2 Hari, Gratis Tambahan 1 Hari"* di beranda (estimasi web tetap normal, promo dikonfirmasi admin), Form Sewa lengkap di `/booking` dengan jam operasional `07:00–22:00` WIB & tombol *"Tanya Ketersediaan Alat ke Admin"*, serta alamat resmi Mampang Prapatan + tautan Google Maps dan nomor WA resmi di konfigurasi.
- **2027-01-02:** Menghapus pembatasan maksimal sewa 6 hari, memperbagus tampilan pesan WhatsApp `*FORM SEWA*` (salam pembuka, garis pemisah, label cetak tebal, bullet unit, durasi & estimasi normal, serta penutup konfirmasi), dan mengganti seluruh data contoh katalog dengan 28 produk riil & 9 kategori riil toko.
- **2027-01-02:** Menghapus keterangan "Pengambilan hanya di toko / tidak tersedia layanan pengantaran" dan memperbaruinya agar fleksibel (bisa ambil langsung di toko atau diantar apabila kurir tersedia sesuai konfirmasi admin di WhatsApp).

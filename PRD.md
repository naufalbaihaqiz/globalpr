# PRD: Website Fokus Photo Rental

## 1. Ringkasan
Landing page dan katalog responsif untuk rental kamera dan perlengkapannya di Jakarta Selatan. Pengunjung memilih barang dan tanggal, lalu diarahkan ke WhatsApp admin.

- Target pengguna: fotografer dan penyelenggara event
- Keunggulan: lebih hemat, setiap 3 hari cukup bayar 2
- Pengambilan: hanya di toko

## 2. Peran
- **Tamu:** tanpa login. Melihat katalog, memilih barang dan tanggal, lanjut ke WA.
- **Admin:** login untuk mengelola kategori dan barang.

## 3. Halaman
| Rute | Isi |
|---|---|
| `/` | Hero, keunggulan dan promo, barang unggulan, cara sewa, lokasi, kontak |
| `/katalog` | Daftar barang, filter kategori, pencarian nama |
| `/booking` | Barang terpilih, tanggal mulai dan selesai, estimasi harga, tombol WA |
| `/admin/login` | Login email dan password |
| `/admin` | Tambah, ubah, hapus barang dan kategori, unggah foto, atur aktif/nonaktif dan unggulan |

## 4. Aturan booking
- Bisa memilih beberapa barang, masing-masing satu unit.
- Pilihan tetap tersimpan saat halaman dimuat ulang (localStorage).
- Tanggal dihitung inklusif: 5-7 Januari = 3 hari. Tanggal sama = 1 hari.
- Tanggal mulai tidak boleh sebelum hari ini (zona Asia/Jakarta). Tanggal selesai tidak boleh sebelum tanggal mulai.
- Tidak ada pilihan jam.

## 5. Harga dan promo
`hari_bayar = jumlah_hari - floor(jumlah_hari / 3)`

`estimasi = total harga per hari semua barang x hari_bayar`

| Jumlah hari | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Hari dibayar | 1 | 2 | 2 | 3 | 4 | 4 |

Harga dalam Rupiah dan diberi label "estimasi".

## 6. Pesan WhatsApp
Tombol membuka `https://wa.me/<nomor>?text=<pesan ter-encode>`.

```
Halo admin, saya mau sewa:
- {nama barang} (Rp{harga}/hari)

Tanggal: {mulai} - {selesai} ({n} hari, bayar {m} hari)
Estimasi total: Rp{total}
```

Syarat, jam ambil, dan pembayaran dibahas admin di chat.

## 7. Data (Supabase)
- `categories`: id, name, slug
- `items`: id, category_id, name, description, price_per_day (integer), image_path, is_active, is_featured, created_at
- `admins`: user_id (mengacu ke auth.users)
- Storage bucket `item-images`

Keamanan (RLS wajib aktif):
- Publik hanya bisa membaca kategori dan barang yang aktif.
- Hanya pengguna yang terdaftar di `admins` yang bisa menulis data dan foto.
- Tidak ada pendaftaran akun dari web. Admin dibuat manual di Supabase.

## 8. Desain
- Monokrom mengikuti logo: latar `#FFFFFF`, teks `#111111`, sekunder `#555555`, garis `#E5E5E5`
- Tombol utama hitam dengan teks putih
- Font: Montserrat (judul), Inter (isi)
- Gaya minimalis, banyak ruang kosong, foto produk jadi fokus
- Mobile-first, nyaman mulai lebar 360px

## 9. Di luar versi pertama
Status "sudah dibooking", stok, denda telat, pembayaran online, akun pelanggan, pengantaran.

## 10. Kriteria selesai
- [ ] Tamu bisa memilih beberapa barang dan tanggal, lalu WA terbuka dengan pesan yang benar
- [ ] Perhitungan promo sesuai tabel dan punya unit test
- [ ] Admin bisa mengelola barang dan foto, perubahan tampil di katalog
- [ ] Tamu tidak bisa membuka `/admin` atau mengubah data
- [ ] Tampilan rapi di HP, tablet, dan desktop
- [ ] `npm run build` berhasil tanpa error

## 11. Data yang masih perlu diisi
Nomor WA admin, alamat toko, jam buka, daftar barang beserta harga dan foto, file logo.

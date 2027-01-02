-- Fokus Rental Jakarta - Ganti seluruh kategori & produk lama dengan katalog riil (9 kategori, 28 produk)
-- Cara pakai: salin seluruh isi file ini ke Supabase Dashboard -> SQL Editor -> New query -> klik Run.
-- Aman dijalankan di database yang sudah punya tabel operasional Web Admin (booking_items.item_id menggunakan ON DELETE SET NULL).

begin;

-- 1. Hapus seluruh produk lama dan kategori lama
delete from public.items;
delete from public.categories;

-- 2. Masukkan 9 kategori riil yang dinormalisasi
insert into public.categories (name, slug)
values
  ('Kamera', 'kamera'),
  ('Kamera + Lensa', 'kamera-lensa'),
  ('Lensa', 'lensa'),
  ('Flash', 'flash'),
  ('Lighting', 'lighting'),
  ('Microphone', 'microphone'),
  ('Battery', 'battery'),
  ('Card', 'card'),
  ('Alat', 'alat');

-- 3. Masukkan 28 produk riil toko
with real_items (
  category_slug,
  name,
  description,
  price_per_day,
  stock,
  image_path,
  is_active,
  is_featured
) as (
  values
    ('kamera', 'Sony A7 Mark II Body', 'Kamera mirrorless full-frame Sony A7 Mark II (body only) siap pakai untuk foto dan liputan.', 250000, 1, null, true, false),
    ('kamera', 'Sony A6400 Body', 'Kamera mirrorless APS-C Sony A6400 (body only) ringkas dengan autofokus cepat.', 180000, 1, null, true, false),
    ('lensa', 'Sony E PZ 16-50mm f/3.5-5.6 OSS (Kit Lens)', 'Lensa kit ringkas Sony E-mount APS-C dengan power zoom dan stabilisasi OSS.', 50000, 1, null, true, false),
    ('lensa', 'Sony FE 28-70mm f/3.5-5.6 OSS', 'Lensa zoom standar Sony Full-Frame dengan Optical SteadyShot untuk dokumentasi harian.', 60000, 1, null, true, false),
    ('kamera-lensa', 'Sony A7 Mark II + Sony FE 28-70mm', 'Paket kamera mirrorless full-frame Sony A7 Mark II lengkap dengan lensa Sony FE 28-70mm.', 280000, 1, null, true, true),
    ('kamera-lensa', 'Sony A6400 + Sony E 16-50mm (Kit Lens)', 'Paket kamera mirrorless Sony A6400 dengan lensa kit 16-50mm untuk foto, vlog, dan liputan.', 200000, 1, null, true, true),
    ('lensa', 'Sony E PZ 18-105mm F4 G OSS', 'Lensa zoom serbaguna Sony G bukaan konstan f/4 dengan power zoom halus untuk video dan event.', 80000, 1, null, true, false),
    ('lensa', 'Sony E 50mm f/1.8 OSS', 'Lensa prime potret Sony APS-C bukaan f/1.8 dengan stabilisasi OSS.', 50000, 1, null, true, false),
    ('lensa', 'Sony FE 50mm F1.8', 'Lensa prime standar Sony Full-Frame 50mm f/1.8 ringan dengan bokeh lembut.', 50000, 1, null, true, false),
    ('lensa', 'Sony E 35mm F1.8 OSS', 'Lensa prime 35mm f/1.8 Sony APS-C berstabilisasi OSS untuk foto street, potret, dan video.', 60000, 1, null, true, false),
    ('lensa', 'Sony FE 28mm F2', 'Lensa wide prime Sony Full-Frame 28mm f/2 tajam untuk dokumentasi, arsitektur, dan low-light.', 70000, 1, null, true, false),
    ('lensa', 'Sigma 35mm F1.4', 'Lensa prime profesional Sigma 35mm f/1.4 dengan ketajaman tinggi dan performa low-light unggul.', 140000, 1, null, true, true),
    ('flash', 'Godox TT600', 'Flash eksternal manual Godox TT600 dengan dukungan wireless 2.4GHz untuk liputan event.', 50000, 1, null, true, false),
    ('lighting', 'Godox SL60W', 'Lampu continuous LED studio Godox SL60W daylight 5600K dengan Bowens mount untuk video dan foto produk.', 180000, 1, null, true, true),
    ('kamera-lensa', 'Nikon D90 + Kit 18-105mm', 'Paket kamera DSLR Nikon D90 lengkap dengan lensa zoom serbaguna 18-105mm.', 150000, 1, null, true, false),
    ('kamera-lensa', 'Canon EOS 70D + Kit Lens 18-55mm', 'Paket kamera DSLR Canon EOS 70D Dual Pixel AF lengkap dengan lensa kit 18-55mm.', 200000, 1, null, true, false),
    ('kamera-lensa', 'Canon EOS M50 + Kit Lens', 'Paket kamera mirrorless ringkas Canon EOS M50 beserta lensa kit untuk konten dan dokumentasi.', 150000, 1, null, true, false),
    ('microphone', 'Saramonic Wireless Blink B2', 'Mikrofon nirkabel dua kanal (2 TX + 1 RX) untuk wawancara, konten YouTube, dan liputan event.', 90000, 1, null, true, true),
    ('card', 'Card Reader', 'Card reader untuk transfer file foto dan video cepat dari kartu memori ke laptop atau perangkat kerja.', 20000, 1, null, true, false),
    ('kamera', 'Canon EOS 70D', 'Kamera DSLR Canon EOS 70D (body) dengan layar putar dan Dual Pixel CMOS AF.', 200000, 1, null, true, false),
    ('battery', 'Dummy Battery', 'Dummy battery untuk suplai daya kontinu saat syuting panjang, live streaming, atau studio.', 25000, 1, null, true, false),
    ('alat', 'Tripod', 'Tripod stabil untuk foto studio, wawancara, timelapse, maupun perekaman video.', 30000, 1, null, true, false),
    ('lensa', 'Canon 50mm', 'Lensa prime Canon 50mm untuk potret tajam dengan latar belakang bokeh alami.', 50000, 1, null, true, false),
    ('kamera-lensa', 'Sony ZV E-10 + Kit Lens 16-50mm', 'Paket kamera mirrorless Sony ZV-E10 + lensa kit 16-50mm favorit kreator konten, vlog, dan video produk.', 200000, 1, null, true, true),
    ('lensa', 'Sigma 30mm f1.4', 'Lensa prime Sigma 30mm f/1.4 bukaan lebar untuk foto potret, konten indoor, dan low-light.', 70000, 1, null, true, false),
    ('lensa', 'Nikon 50mm', 'Lensa prime Nikon 50mm ringan untuk foto potret dan dokumentasi sehari-hari.', 50000, 1, null, true, false),
    ('battery', 'Battery Sony NP-FW50', 'Baterai cadangan Sony NP-FW50 kompatibel untuk Sony A7 Mark II, A6400, ZV-E10, dan seri terkait.', 30000, 1, null, true, false),
    ('lighting', 'Trigger', 'Wireless flash trigger untuk memicu flash eksternal secara nirkabel di studio maupun lapangan.', 30000, 1, null, true, false)
)
insert into public.items (
  category_id,
  name,
  description,
  price_per_day,
  stock,
  image_path,
  is_active,
  is_featured
)
select
  c.id,
  r.name,
  r.description,
  r.price_per_day,
  r.stock,
  r.image_path,
  r.is_active,
  r.is_featured
from real_items r
join public.categories c on c.slug = r.category_slug;

commit;

-- Cek ringkas hasil setelah dijalankan:
select
  (select count(*) from public.categories) as total_categories,
  (select count(*) from public.items) as total_items;

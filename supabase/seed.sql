-- Fokus Photo Rental - Data contoh (PLACEHOLDER) untuk pengembangan dan pengujian
-- Jalankan secara opsional setelah migrasi 202612220001_initial_schema_and_rls.sql.
-- Semua harga, stok, dan deskripsi di bawah adalah contoh sementara sesuai PRD bagian 11.

insert into public.categories (name, slug)
values
  ('Kamera', 'kamera'),
  ('Lensa', 'lensa'),
  ('Lighting', 'lighting'),
  ('Audio & Aksesori', 'audio-aksesori')
on conflict (slug) do nothing;

with sample_items (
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
    (
      'kamera',
      'Sony A7 IV (Body Only)',
      '[CONTOH] Kamera mirrorless full-frame 33MP untuk foto dan video event. Termasuk 2 baterai dan charger.',
      280000,
      3,
      null,
      true,
      true
    ),
    (
      'kamera',
      'Canon EOS R6 Mark II (Body Only)',
      '[CONTOH] Kamera mirrorless full-frame cepat dengan autofokus presisi untuk liputan dan potret.',
      275000,
      2,
      null,
      true,
      true
    ),
    (
      'lensa',
      'Sony FE 24-70mm f/2.8 GM II',
      '[CONTOH] Lensa zoom serbaguna bukaan f/2.8 tajam untuk kebutuhan dokumentasi dan komersial.',
      175000,
      2,
      null,
      true,
      true
    ),
    (
      'lensa',
      'Sony FE 70-200mm f/2.8 GM OSS II',
      '[CONTOH] Lensa telefoto cepat untuk panggung, wedding, dan olahraga.',
      200000,
      1,
      null,
      true,
      false
    ),
    (
      'lighting',
      'Godox AD600Pro Flash Strobe',
      '[CONTOH] Lampu strobe portabel 600Ws dengan baterai internal untuk pemotretan studio maupun outdoor.',
      150000,
      3,
      null,
      true,
      true
    ),
    (
      'lighting',
      'Aputure Amaran 200x S Bi-Color LED',
      '[CONTOH] Contoh barang berstok 0 untuk menguji tampilan status "Stok habis" di katalog.',
      125000,
      0,
      null,
      true,
      false
    ),
    (
      'audio-aksesori',
      'DJI Mic 2 Wireless (2 TX + 1 RX)',
      '[CONTOH] Mikrofon nirkabel dua kanal dengan charging case untuk wawancara dan dokumentasi video.',
      100000,
      4,
      null,
      true,
      false
    ),
    (
      'audio-aksesori',
      'Tripod Manfrotto Befree Live (Nonaktif Contoh)',
      '[CONTOH] Barang nonaktif untuk memastikan kebijakan RLS menyembunyikan item ini dari tamu.',
      65000,
      2,
      null,
      false,
      false
    )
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
  s.name,
  s.description,
  s.price_per_day,
  s.stock,
  s.image_path,
  s.is_active,
  s.is_featured
from sample_items s
join public.categories c on c.slug = s.category_slug
where not exists (
  select 1
  from public.items existing
  where existing.name = s.name
);

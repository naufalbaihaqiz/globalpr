import type { Category, Item } from "@/lib/types";

/**
 * Data contoh sementara (PLACEHOLDER) — hanya ditampilkan ketika variabel
 * lingkungan Supabase belum diatur di .env.local agar pratinjau tetap bisa diuji.
 */
export const SAMPLE_CATEGORIES: ReadonlyArray<Category> = [
  { id: "sample-cat-kamera", name: "Kamera", slug: "kamera" },
  { id: "sample-cat-lensa", name: "Lensa", slug: "lensa" },
  { id: "sample-cat-lighting", name: "Lighting", slug: "lighting" },
  {
    id: "sample-cat-audio",
    name: "Audio & Aksesori",
    slug: "audio-aksesori",
  },
];

export const SAMPLE_ITEMS: ReadonlyArray<Item> = [
  {
    id: "sample-item-a7iv",
    category_id: "sample-cat-kamera",
    name: "Sony A7 IV (Body Only)",
    description:
      "[CONTOH] Kamera mirrorless full-frame 33MP untuk foto dan video event. Termasuk 2 baterai dan charger.",
    price_per_day: 280_000,
    stock: 3,
    image_path: null,
    is_active: true,
    is_featured: true,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "sample-item-r6ii",
    category_id: "sample-cat-kamera",
    name: "Canon EOS R6 Mark II (Body Only)",
    description:
      "[CONTOH] Kamera mirrorless full-frame cepat dengan autofokus presisi untuk liputan dan potret.",
    price_per_day: 275_000,
    stock: 2,
    image_path: null,
    is_active: true,
    is_featured: true,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "sample-item-2470gm2",
    category_id: "sample-cat-lensa",
    name: "Sony FE 24-70mm f/2.8 GM II",
    description:
      "[CONTOH] Lensa zoom serbaguna bukaan f/2.8 tajam untuk kebutuhan dokumentasi dan komersial.",
    price_per_day: 175_000,
    stock: 2,
    image_path: null,
    is_active: true,
    is_featured: true,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "sample-item-70200gm2",
    category_id: "sample-cat-lensa",
    name: "Sony FE 70-200mm f/2.8 GM OSS II",
    description:
      "[CONTOH] Lensa telefoto cepat untuk panggung, wedding, dan olahraga.",
    price_per_day: 200_000,
    stock: 1,
    image_path: null,
    is_active: true,
    is_featured: false,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "sample-item-ad600pro",
    category_id: "sample-cat-lighting",
    name: "Godox AD600Pro Flash Strobe",
    description:
      "[CONTOH] Lampu strobe portabel 600Ws dengan baterai internal untuk pemotretan studio maupun outdoor.",
    price_per_day: 150_000,
    stock: 3,
    image_path: null,
    is_active: true,
    is_featured: true,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "sample-item-amaran200xs",
    category_id: "sample-cat-lighting",
    name: "Aputure Amaran 200x S Bi-Color LED",
    description:
      "[CONTOH] Contoh barang berstok 0 untuk menguji tampilan status Stok habis di katalog.",
    price_per_day: 125_000,
    stock: 0,
    image_path: null,
    is_active: true,
    is_featured: false,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "sample-item-djimic2",
    category_id: "sample-cat-audio",
    name: "DJI Mic 2 Wireless (2 TX + 1 RX)",
    description:
      "[CONTOH] Mikrofon nirkabel dua kanal dengan charging case untuk wawancara dan dokumentasi video.",
    price_per_day: 100_000,
    stock: 4,
    image_path: null,
    is_active: true,
    is_featured: false,
    created_at: "2026-01-01T00:00:00.000Z",
  },
];

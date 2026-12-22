import { Suspense } from "react";
import { ItemCard } from "@/components/catalog/ItemCard";
import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SITE_CONFIG } from "@/lib/config";
import { calculateBillableDays } from "@/lib/pricing";
import { getFeaturedCatalogData } from "@/lib/supabase/public";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const PROMO_SAMPLE_DAYS = [1, 2, 3, 4, 5, 6] as const;

const RENTAL_STEPS = [
  {
    step: "01",
    title: "Pilih barang dan jumlah unit",
    description:
      "Telusuri katalog, pilih beberapa perlengkapan sekaligus sesuai stok yang tersedia.",
  },
  {
    step: "02",
    title: "Tentukan tanggal sewa",
    description:
      "Masukkan tanggal mulai dan selesai. Perhitungan hari bersifat inklusif tanpa perlu pilih jam.",
  },
  {
    step: "03",
    title: "Lihat estimasi promo otomatis",
    description:
      "Setiap kelipatan 3 hari otomatis dihitung bayar 2 hari dalam Rupiah sebagai estimasi total.",
  },
  {
    step: "04",
    title: "Kirim ke WhatsApp & ambil di toko",
    description:
      "Konfirmasi ketersediaan tanggal, syarat, dan jam pengambilan di toko langsung bersama admin.",
  },
] as const;

async function FeaturedItemsSection() {
  const { items, categories, isPreviewData, error } =
    await getFeaturedCatalogData();

  const categoryNameById = new Map(categories.map((cat) => [cat.id, cat.name]));

  if (error) {
    return (
      <div className="border border-[#E5E5E5] p-6 text-sm text-[#555555]">
        {error}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="border border-[#E5E5E5] p-8 text-center">
        <p className="text-sm text-[#555555]">
          Belum ada barang unggulan yang ditampilkan.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {isPreviewData ? (
        <p className="border border-[#E5E5E5] px-4 py-3 text-xs text-[#555555]">
          <span className="font-medium text-[#111111]">Mode pratinjau:</span>{" "}
          Menampilkan data contoh sementara karena variabel Supabase belum
          diatur.
        </p>
      ) : null}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            categoryName={
              item.category_id
                ? (categoryNameById.get(item.category_id) ?? null)
                : null
            }
          />
        ))}
      </div>
    </div>
  );
}

function FeaturedItemsSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((slot) => (
        <div
          key={slot}
          className="h-80 border border-[#E5E5E5] bg-[#FFFFFF] p-5"
        >
          <div className="aspect-[4/3] w-full border border-[#E5E5E5]" />
          <div className="mt-4 h-4 w-2/3 border border-[#E5E5E5]" />
          <div className="mt-2 h-3 w-1/2 border border-[#E5E5E5]" />
        </div>
      ))}
    </div>
  );
}

export default function HomePage() {
  const contactWhatsAppUrl = buildWhatsAppUrl(
    "Halo admin Fokus Photo Rental, saya ingin menanyakan ketersediaan sewa perlengkapan kamera.",
  );

  return (
    <div className="bg-[#FFFFFF]">
      {/* Hero */}
      <section className="border-b border-[#E5E5E5] py-16 sm:py-24">
        <Container>
          <div className="max-w-3xl">
            <p className="text-xs font-medium uppercase tracking-widest text-[#555555]">
              {SITE_CONFIG.locationShort} · {SITE_CONFIG.pickupPolicy}
            </p>
            <h1 className="mt-4 text-3xl font-semibold leading-tight text-[#111111] sm:text-5xl">
              Rental kamera &amp; perlengkapan foto di Jakarta Selatan.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#555555] sm:text-lg">
              Pilihan tepat untuk fotografer dan penyelenggara event. Lebih
              hemat dengan promo setiap 3 hari cukup bayar 2. Pilih unit dan
              tanggal di katalog, lalu lanjutkan ke WhatsApp admin.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <LinkButton href="/katalog" variant="primary">
                Lihat Katalog
              </LinkButton>
              <LinkButton href="/booking" variant="secondary">
                Hitung Estimasi Sewa
              </LinkButton>
            </div>
          </div>
        </Container>
      </section>

      {/* Keunggulan & Promo */}
      <section className="border-b border-[#E5E5E5] py-14 sm:py-20">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="min-w-0 space-y-4 lg:col-span-5">
              <p className="text-xs font-medium uppercase tracking-widest text-[#555555]">
                Keunggulan &amp; Promo
              </p>
              <h2 className="text-2xl font-semibold text-[#111111] sm:text-3xl">
                Lebih hemat: setiap 3 hari cukup bayar 2.
              </h2>
              <p className="text-sm leading-relaxed text-[#555555]">
                Tarif dihitung per hari secara inklusif (contoh: sewa 5–7
                Januari = 3 hari, cukup bayar 2 hari). Tanpa akun pelanggan,
                semua unit dicek bersama saat pengambilan di toko.
              </p>
            </div>

            <div className="min-w-0 lg:col-span-7">
              <div className="overflow-x-auto border border-[#E5E5E5]">
                <table className="w-full border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[#E5E5E5]">
                      <th className="px-2.5 py-2.5 font-heading text-[11px] font-semibold uppercase tracking-wider text-[#555555] sm:px-4 sm:py-3 sm:text-xs">
                        Durasi
                      </th>
                      {PROMO_SAMPLE_DAYS.map((day) => (
                        <th
                          key={day}
                          className="border-l border-[#E5E5E5] px-2 py-2.5 text-center font-heading text-[11px] font-semibold text-[#111111] sm:px-4 sm:py-3 sm:text-xs"
                        >
                          {day}h
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-2.5 py-2.5 text-[11px] font-medium uppercase tracking-wider text-[#555555] sm:px-4 sm:py-3 sm:text-xs">
                        Bayar
                      </td>
                      {PROMO_SAMPLE_DAYS.map((day) => (
                        <td
                          key={day}
                          className="border-l border-[#E5E5E5] px-2 py-2.5 text-center font-medium text-[#111111] sm:px-4 sm:py-3"
                        >
                          {calculateBillableDays(day)}h
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs text-[#555555]">
                * Keterangan: 1h = 1 hari. Semua total harga di website bersifat
                estimasi dalam Rupiah.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* Barang Unggulan */}
      <section className="border-b border-[#E5E5E5] py-14 sm:py-20">
        <Container>
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-[#555555]">
                Pilihan Populer
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-[#111111] sm:text-3xl">
                Barang Unggulan
              </h2>
            </div>
            <LinkButton href="/katalog" variant="secondary">
              Lihat Semua Katalog
            </LinkButton>
          </div>

          <Suspense fallback={<FeaturedItemsSkeleton />}>
            <FeaturedItemsSection />
          </Suspense>
        </Container>
      </section>

      {/* Cara Sewa */}
      <section className="border-b border-[#E5E5E5] py-14 sm:py-20">
        <Container>
          <div className="max-w-xl">
            <p className="text-xs font-medium uppercase tracking-widest text-[#555555]">
              Alur Pemesanan
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-[#111111] sm:text-3xl">
              Cara Sewa di {SITE_CONFIG.shortName}
            </h2>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {RENTAL_STEPS.map((item) => (
              <div
                key={item.step}
                className="flex flex-col border border-[#E5E5E5] p-6"
              >
                <span className="font-heading text-xs font-semibold tracking-widest text-[#555555]">
                  {item.step}
                </span>
                <h3 className="mt-3 font-heading text-base font-semibold text-[#111111]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#555555]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Lokasi & Kontak */}
      <section className="py-14 sm:py-20">
        <Container>
          <div className="grid gap-8 md:grid-cols-2">
            <div className="border border-[#E5E5E5] p-6 sm:p-8">
              <p className="text-xs font-medium uppercase tracking-widest text-[#555555]">
                Lokasi Toko
              </p>
              <h2 className="mt-2 text-xl font-semibold text-[#111111] sm:text-2xl">
                {SITE_CONFIG.locationShort}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#555555]">
                {SITE_CONFIG.storeAddress}
              </p>
              <p className="mt-2 text-sm text-[#555555]">
                Jam buka: {SITE_CONFIG.openingHours}
              </p>
              <p className="mt-4 border-t border-[#E5E5E5] pt-4 text-xs text-[#555555]">
                {SITE_CONFIG.pickupPolicy}. Tidak tersedia layanan pengantaran.
              </p>
            </div>

            <div className="flex flex-col justify-between border border-[#E5E5E5] p-6 sm:p-8">
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-[#555555]">
                  Kontak Admin
                </p>
                <h2 className="mt-2 text-xl font-semibold text-[#111111] sm:text-2xl">
                  Butuh rekomendasi alat atau cek jadwal?
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#555555]">
                  Hubungi admin langsung melalui WhatsApp untuk konfirmasi
                  ketersediaan tanggal, syarat sewa, jam ambil, dan pembayaran.
                </p>
                <p className="mt-3 text-sm font-medium text-[#111111]">
                  WhatsApp: {SITE_CONFIG.whatsappNumber}
                </p>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <a
                  href={contactWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center border border-[#111111] bg-[#111111] px-5 py-3 text-sm font-medium text-[#FFFFFF] transition-opacity hover:opacity-90"
                >
                  Chat Admin via WhatsApp
                </a>
                <LinkButton href="/katalog" variant="secondary">
                  Buka Katalog
                </LinkButton>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}

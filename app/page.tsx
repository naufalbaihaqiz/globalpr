import { Suspense } from "react";
import { ItemCard } from "@/components/catalog/ItemCard";
import { HeroPhoto } from "@/components/layout/HeroPhoto";
import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SITE_CONFIG } from "@/lib/config";
import { calculateBillableDays } from "@/lib/pricing";
import { getFeaturedCatalogData } from "@/lib/supabase/public";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const PROMO_SAMPLE_DAYS = [1, 2, 3, 4, 5, 6] as const;

const RENTAL_HIGHLIGHTS = [
  { label: "Promo otomatis", title: "Sewa 3 hari, bayar 2" },
  { label: "Pengambilan", title: "Ambil langsung di toko" },
  { label: "Konfirmasi", title: "Lewat WhatsApp admin" },
] as const;

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5 shrink-0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={diagonal ? "M6 18 18 6M7 6h11v11" : "M3 12h17m-6-6 6 6-6 6"} />
    </svg>
  );
}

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
        <p className="rounded-lg border border-border px-4 py-3 text-sm text-muted">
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
          className="h-80 rounded-xl border border-border bg-background p-5"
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
    <div className="bg-background">
      <section aria-labelledby="hero-title" className="pb-8 pt-9 sm:pb-12 sm:pt-12 lg:py-16">
        <Container className="grid items-center gap-8 lg:grid-cols-[minmax(0,0.96fr)_minmax(0,1.04fr)] lg:gap-10">
          <div>
            <p className="flex items-center gap-2.5 text-sm font-semibold uppercase tracking-widest text-muted">
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-foreground" />
              Rental kamera · {SITE_CONFIG.locationShort}
            </p>
            <h1 id="hero-title" className="mt-5 text-[clamp(2.5rem,5.5vw,4.25rem)] font-bold leading-[0.99] tracking-[-0.06em]">
              Sewa alat.<br />Fokus berkarya.
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-muted sm:mt-6 sm:text-lg">
              Kamera, lensa, dan perlengkapan foto untuk proyek berikutnya. Pilih alat dan tanggal, lalu konfirmasi sewa lewat WhatsApp.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <LinkButton href="/katalog" className="min-h-12 rounded-lg">
                Lihat Katalog <Arrow />
              </LinkButton>
              <LinkButton href="/booking" variant="secondary" className="min-h-12 rounded-lg">
                Hitung Estimasi Sewa
              </LinkButton>
            </div>
          </div>
          <HeroPhoto />
        </Container>
      </section>

      <section aria-label="Keunggulan sewa" className="bg-foreground text-background">
        <Container>
          <ul className="grid divide-y divide-muted md:grid-cols-3 md:divide-x md:divide-y-0">
            {RENTAL_HIGHLIGHTS.map(({ label, title }, index) => (
              <li key={label} className="flex items-center gap-4 py-3.5 md:px-5 md:py-5 md:first:pl-0 lg:gap-5 lg:px-8">
                <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full border border-muted font-mono text-sm tabular-nums">0{index + 1}</span>
                <div>
                  <p className="text-sm text-border">{label}</p>
                  <p className="mt-0.5 font-heading text-sm font-bold lg:text-base">{title}</p>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="promo-title" className="border-b border-border py-10 sm:py-14">
        <Container>
          <div className="grid gap-7 lg:grid-cols-12 lg:items-center lg:gap-10">
            <div className="min-w-0 space-y-4 lg:col-span-5">
              <p className="text-sm font-semibold uppercase tracking-widest text-muted">
                Promo sewa
              </p>
              <h2 id="promo-title" className="text-3xl font-bold sm:text-4xl">
                Sewa lebih lama, bayar lebih hemat.
              </h2>
              <p className="text-sm leading-relaxed text-[#555555]">
                Tarif dihitung per hari secara inklusif (contoh: sewa 5–7
                Januari = 3 hari, cukup bayar 2 hari). Tanpa akun pelanggan,
                semua unit dicek bersama saat pengambilan di toko.
              </p>
            </div>

            <div className="min-w-0 lg:col-span-7">
              <div className="overflow-hidden rounded-xl border border-border">
                <table className="w-full table-fixed border-collapse text-left text-sm">
                  <caption className="sr-only">Contoh durasi sewa dan jumlah hari yang dibayar</caption>
                  <thead>
                    <tr className="border-b border-border">
                      <th scope="col" className="w-[24%] px-3 py-3 font-semibold">
                        Durasi
                      </th>
                      {PROMO_SAMPLE_DAYS.map((day) => (
                        <th
                          key={day}
                          scope="col"
                          className="border-l border-border py-3 text-center font-semibold"
                        >
                          {day}h
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th scope="row" className="px-3 py-3 font-medium text-muted">
                        Bayar
                      </th>
                      {PROMO_SAMPLE_DAYS.map((day) => (
                        <td
                          key={day}
                          className="border-l border-border py-3 text-center font-semibold"
                        >
                          {calculateBillableDays(day)}h
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-sm text-muted">
                1h = 1 hari. Harga di website merupakan estimasi dalam Rupiah.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* Barang Unggulan */}
      <section aria-labelledby="featured-title" className="border-b border-border py-12 sm:py-16 lg:py-20">
        <Container>
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-muted">
                Pilihan Populer
              </p>
              <h2 id="featured-title" className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
                Perlengkapan unggulan
              </h2>
              <p className="mt-3 text-sm text-muted sm:text-base">Temukan alat yang pas untuk pemotretan berikutnya.</p>
            </div>
            <LinkButton href="/katalog" variant="secondary" className="min-h-11 self-start rounded-lg sm:self-auto">
              Semua Barang <Arrow diagonal />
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
            <p className="text-sm font-semibold uppercase tracking-widest text-muted">
              Alur Pemesanan
            </p>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
              Cara Sewa di {SITE_CONFIG.shortName}
            </h2>
          </div>

          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {RENTAL_STEPS.map((item) => (
              <li
                key={item.step}
                className="flex flex-col rounded-xl border border-border p-5"
              >
                <span className="grid size-10 place-items-center rounded-full bg-foreground font-mono text-sm text-background">
                  {item.step}
                </span>
                <h3 className="mt-3 font-heading text-base font-semibold text-[#111111]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#555555]">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Lokasi & Kontak */}
      <section className="py-14 sm:py-20">
        <Container>
          <div className="grid rounded-2xl border border-border md:grid-cols-2">
            <div className="border-b border-border p-5 sm:p-8 md:border-b-0 md:border-r">
              <p className="text-sm font-semibold uppercase tracking-widest text-muted">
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
              <p className="mt-4 border-t border-border pt-4 text-sm text-muted">
                {SITE_CONFIG.pickupPolicy}. Tidak tersedia layanan pengantaran.
              </p>
            </div>

            <div className="flex flex-col justify-between p-5 sm:p-8">
              <div>
                <p className="text-sm font-semibold uppercase tracking-widest text-muted">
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

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={contactWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-foreground bg-foreground px-4 py-3 text-sm font-medium text-background hover:bg-muted"
                >
                  Chat Admin via WhatsApp <Arrow diagonal />
                </a>
                <LinkButton href="/katalog" variant="secondary" className="min-h-11 rounded-lg">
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

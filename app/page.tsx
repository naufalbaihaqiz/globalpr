import { Suspense } from "react";
import { ItemCard } from "@/components/catalog/ItemCard";
import { HeroPhoto } from "@/components/layout/HeroPhoto";
import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SITE_CONFIG } from "@/lib/config";
import { getFeaturedCatalogData } from "@/lib/supabase/public";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const SERVICE_HIGHLIGHTS = [
  {
    label: "Kualitas unit",
    title: "Terawat & siap pakai",
    description:
      "Setiap kamera, lensa, dan lampu dicek kondisinya sebelum diserahkan di toko.",
  },
  {
    label: "Transparan",
    title: "Tarif harian jelas",
    description:
      "Estimasi total dihitung langsung berdasarkan jumlah unit dan durasi hari inklusif.",
  },
  {
    label: "Pengambilan",
    title: "Ambil langsung di toko",
    description:
      "Pengambilan dan pengecekan alat dilakukan langsung di lokasi kami di Jakarta Selatan.",
  },
] as const;

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className="size-5 shrink-0"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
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
    title: "Cek estimasi total sewa",
    description:
      "Ringkasan daftar barang, durasi hari, dan estimasi total dalam Rupiah tersusun otomatis.",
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
      <div className="rounded-xl border border-border p-6 text-sm text-muted">
        {error}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-border p-8 text-center">
        <p className="text-sm text-muted">
          Belum ada barang unggulan yang ditampilkan.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {isPreviewData ? (
        <p className="rounded-xl border border-border px-4 py-3 text-sm text-muted">
          <span className="font-semibold text-foreground">Mode pratinjau:</span>{" "}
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
          <div className="aspect-[4/3] w-full rounded-lg border border-border" />
          <div className="mt-4 h-4 w-2/3 border border-border" />
          <div className="mt-2 h-3 w-1/2 border border-border" />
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
      {/* Hero */}
      <section
        aria-labelledby="hero-title"
        className="pb-8 pt-9 sm:pb-12 sm:pt-12 lg:py-16"
      >
        <Container className="grid items-center gap-8 lg:grid-cols-[minmax(0,0.96fr)_minmax(0,1.04fr)] lg:gap-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted sm:text-sm">
              Rental kamera · {SITE_CONFIG.locationShort}
            </p>
            <h1
              id="hero-title"
              className="mt-4 text-[clamp(2.5rem,5.5vw,4.25rem)] font-bold leading-[0.99] tracking-[-0.05em]"
            >
              Sewa alat.
              <br />
              Fokus berkarya.
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-muted sm:mt-6 sm:text-lg">
              Kamera, lensa, dan perlengkapan foto untuk fotografer dan
              penyelenggara event. Pilih alat dan tanggal, lalu konfirmasi sewa
              lewat WhatsApp admin.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <LinkButton href="/katalog" className="min-h-12">
                Lihat Katalog <Arrow />
              </LinkButton>
              <LinkButton
                href="/booking"
                variant="secondary"
                className="min-h-12"
              >
                Hitung Estimasi Sewa
              </LinkButton>
            </div>
          </div>
          <HeroPhoto />
        </Container>
      </section>

      {/* Keunggulan Layanan */}
      <section
        aria-labelledby="advantages-title"
        className="border-y border-border py-10 sm:py-14"
      >
        <Container>
          <div className="mb-8 max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted sm:text-sm">
              Keunggulan Layanan
            </p>
            <h2
              id="advantages-title"
              className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            >
              Ringkas, transparan, dan siap untuk produksi.
            </h2>
          </div>

          <div className="grid divide-y divide-border border-y border-border md:grid-cols-3 md:divide-x md:divide-y-0">
            {SERVICE_HIGHLIGHTS.map((item) => (
              <div
                key={item.label}
                className="py-5 md:px-6 md:py-6 md:first:pl-0 md:last:pr-0"
              >
                <p className="text-xs font-semibold uppercase tracking-widest text-muted">
                  {item.label}
                </p>
                <h3 className="mt-2 font-heading text-lg font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Barang Unggulan */}
      <section
        aria-labelledby="featured-title"
        className="border-b border-border py-12 sm:py-16 lg:py-20"
      >
        <Container>
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted sm:text-sm">
                Pilihan Populer
              </p>
              <h2
                id="featured-title"
                className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
              >
                Perlengkapan unggulan
              </h2>
              <p className="mt-2 text-sm text-muted sm:text-base">
                Temukan alat yang pas untuk pemotretan berikutnya.
              </p>
            </div>
            <LinkButton
              href="/katalog"
              variant="secondary"
              className="self-start sm:self-auto"
            >
              Semua Barang <Arrow diagonal />
            </LinkButton>
          </div>

          <Suspense fallback={<FeaturedItemsSkeleton />}>
            <FeaturedItemsSection />
          </Suspense>
        </Container>
      </section>

      {/* Cara Sewa */}
      <section className="border-b border-border py-14 sm:py-20">
        <Container>
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted sm:text-sm">
              Alur Pemesanan
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Cara Sewa di {SITE_CONFIG.shortName}
            </h2>
          </div>

          <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {RENTAL_STEPS.map((item) => (
              <li
                key={item.step}
                className="flex flex-col border-t border-foreground pt-5"
              >
                <span className="font-mono text-xs font-semibold tracking-widest text-muted">
                  {item.step}
                </span>
                <h3 className="mt-3 font-heading text-base font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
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
            <div className="border-b border-border p-6 sm:p-8 md:border-b-0 md:border-r">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted sm:text-sm">
                Lokasi Toko
              </p>
              <h2 className="mt-2 text-xl font-bold text-foreground sm:text-2xl">
                {SITE_CONFIG.locationShort}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                {SITE_CONFIG.storeAddress}
              </p>
              <p className="mt-2 text-sm text-muted">
                Jam buka: {SITE_CONFIG.openingHours}
              </p>
              <p className="mt-4 border-t border-border pt-4 text-sm text-muted">
                {SITE_CONFIG.pickupPolicy}. Tidak tersedia layanan pengantaran.
              </p>
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-muted sm:text-sm">
                  Kontak Admin
                </p>
                <h2 className="mt-2 text-xl font-bold text-foreground sm:text-2xl">
                  Butuh rekomendasi alat atau cek jadwal?
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-muted">
                  Hubungi admin langsung melalui WhatsApp untuk konfirmasi
                  ketersediaan tanggal, syarat sewa, jam ambil, dan pembayaran.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={contactWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-foreground bg-foreground px-5 py-3 text-sm font-medium text-background transition-colors hover:bg-muted"
                >
                  Chat Admin via WhatsApp <Arrow diagonal />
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

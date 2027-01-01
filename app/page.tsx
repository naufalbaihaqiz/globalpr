import {
  ArrowUpRight,
  Clock,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { Suspense } from "react";
import { ItemCard } from "@/components/catalog/ItemCard";
import { HeroGearShowcase } from "@/components/home/HeroGearShowcase";
import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SITE_CONFIG } from "@/lib/config";
import { getFeaturedCatalogData } from "@/lib/supabase/public";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const SERVICE_HIGHLIGHTS = [
  {
    code: "01",
    label: "Kualitas Unit",
    title: "Terawat & siap pakai",
    description:
      "Setiap kamera, lensa, dan lighting diperiksa fungsinya secara menyeluruh sebelum diserahkan di toko.",
  },
  {
    code: "02",
    label: "Transparan",
    title: "Tarif harian jelas",
    description:
      "Estimasi total dihitung otomatis sesuai jumlah unit dan durasi hari inklusif tanpa biaya tersembunyi.",
  },
  {
    code: "03",
    label: "Pengambilan",
    title: "Ambil langsung di toko",
    description:
      "Serah-terima dan pengecekan unit dilakukan langsung di lokasi kami di Jakarta Selatan.",
  },
] as const;

const RENTAL_STEPS = [
  {
    step: "01",
    title: "Pilih barang & jumlah",
    description:
      "Telusuri katalog dan pilih beberapa perlengkapan sekaligus sesuai stok yang tersedia.",
  },
  {
    step: "02",
    title: "Tentukan tanggal sewa",
    description:
      "Masukkan tanggal mulai dan selesai. Perhitungan hari bersifat inklusif tanpa perlu pilih jam.",
  },
  {
    step: "03",
    title: "Cek estimasi total",
    description:
      "Ringkasan daftar barang, durasi hari, dan estimasi total dalam Rupiah tersusun otomatis.",
  },
  {
    step: "04",
    title: "Konfirmasi & ambil di toko",
    description:
      "Kirim ringkasan ke WhatsApp admin untuk konfirmasi jadwal, lalu ambil alat di toko.",
  },
] as const;

async function HeroShowcaseLoader() {
  const { items, categories, isPreviewData } = await getFeaturedCatalogData();
  return (
    <HeroGearShowcase
      items={items}
      categories={categories}
      isPreviewData={isPreviewData}
    />
  );
}

function HeroShowcaseSkeleton() {
  return (
    <section className="studio-stage border-b border-border/80 py-14 sm:py-20">
      <Container className="grid items-center gap-10 lg:grid-cols-12">
        <div className="aspect-[4/3] w-full rounded-2xl bg-slate-200/60 lg:col-span-6" />
        <div className="space-y-4 lg:col-span-6">
          <div className="h-3 w-28 rounded bg-slate-200" />
          <div className="h-12 w-3/4 rounded bg-slate-200" />
          <div className="h-16 w-full rounded bg-slate-200/80" />
          <div className="flex gap-3 pt-4">
            <div className="h-12 w-40 rounded-lg bg-slate-200" />
            <div className="h-12 w-44 rounded-lg bg-slate-400/40" />
          </div>
        </div>
      </Container>
    </section>
  );
}

async function FeaturedItemsSection() {
  const { items, categories, isPreviewData, error } =
    await getFeaturedCatalogData();

  const categoryNameById = new Map(categories.map((cat) => [cat.id, cat.name]));

  if (error) {
    return (
      <div className="rounded-xl border border-danger-border bg-danger-soft p-6 text-sm text-danger">
        {error}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-surface p-8 text-center">
        <p className="text-sm text-muted">
          Belum ada barang unggulan yang ditampilkan.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {isPreviewData ? (
        <p className="rounded-xl border border-accent-border bg-accent-soft px-4 py-3 text-sm text-slate-950">
          <span className="font-semibold">Mode pratinjau:</span> Menampilkan
          data contoh sementara karena koneksi database belum diatur.
        </p>
      ) : null}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            sample={isPreviewData}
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
          className="h-88 rounded-xl border border-border bg-surface p-5 shadow-xs"
        >
          <div className="aspect-[5/4] w-full rounded-lg bg-surface-subtle" />
          <div className="mt-4 h-4 w-2/3 rounded bg-surface-subtle" />
          <div className="mt-2 h-3 w-1/2 rounded bg-surface-subtle" />
        </div>
      ))}
    </div>
  );
}

export default function HomePage() {
  const contactWhatsAppUrl = buildWhatsAppUrl(
    `Halo admin ${SITE_CONFIG.name}, saya ingin menanyakan ketersediaan sewa perlengkapan kamera.`,
  );

  return (
    <div className="bg-background">
      {/* Interactive Showroom Hero Showcase */}
      <Suspense fallback={<HeroShowcaseSkeleton />}>
        <HeroShowcaseLoader />
      </Suspense>

      {/* Keunggulan Layanan — Architectural 3-Column Strip */}
      <section
        aria-labelledby="advantages-title"
        className="border-b border-border/80 bg-surface py-14 sm:py-16"
      >
        <Container>
          <h2 id="advantages-title" className="sr-only">
            Keunggulan layanan
          </h2>

          <div className="grid gap-8 md:grid-cols-3 md:divide-x md:divide-border/80 md:gap-0">
            {SERVICE_HIGHLIGHTS.map((item, idx) => (
              <div
                key={item.label}
                className={
                  idx === 0
                    ? "md:pr-8"
                    : idx === 1
                      ? "md:px-8"
                      : "md:pl-8"
                }
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                    {item.label}
                  </p>
                  <span className="font-heading text-xs font-bold text-slate-800 tabular-nums">
                    {item.code}
                  </span>
                </div>
                <h3 className="mt-3 font-heading text-lg font-bold text-slate-950">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Barang Unggulan */}
      <section
        id="unggulan"
        aria-labelledby="featured-title"
        className="py-16 sm:py-20"
      >
        <Container>
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                Pilihan Populer
              </p>
              <h2
                id="featured-title"
                className="mt-2 text-3xl font-bold text-slate-950 sm:text-4xl"
              >
                Perlengkapan unggulan
              </h2>
              <p className="mt-2 text-sm text-slate-600 sm:text-base">
                Unit favorit fotografer dan tim produksi, siap diambil di toko.
              </p>
            </div>
            <LinkButton
              href="/katalog"
              variant="secondary"
              className="self-start sm:self-auto"
            >
              <span>Semua Barang</span>
              <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
            </LinkButton>
          </div>

          <Suspense fallback={<FeaturedItemsSkeleton />}>
            <FeaturedItemsSection />
          </Suspense>
        </Container>
      </section>

      {/* Cara Sewa — Midnight Slate Architectural Contrast Band (#11212D) */}
      <section className="border-y border-slate-800 bg-slate-900 py-16 text-white sm:py-20">
        <Container>
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
              Alur Pemesanan
            </p>
            <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">
              Cara sewa di {SITE_CONFIG.shortName}
            </h2>
          </div>

          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {RENTAL_STEPS.map((item) => (
              <li
                key={item.step}
                className="flex flex-col rounded-xl border border-slate-800 bg-slate-950/60 p-6 transition-colors hover:border-slate-600"
              >
                <span className="inline-flex size-10 items-center justify-center rounded-lg border border-slate-800 bg-slate-800/70 font-heading text-sm font-bold text-slate-200 tabular-nums">
                  {item.step}
                </span>
                <h3 className="mt-4 font-heading text-base font-bold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Lokasi & Kontak */}
      <section className="py-16 sm:py-20">
        <Container>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="flex flex-col justify-between rounded-xl border border-border bg-surface p-6 shadow-xs sm:p-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Lokasi Toko
                </p>
                <h2 className="mt-2 text-2xl font-bold text-slate-950">
                  {SITE_CONFIG.locationShort}
                </h2>
                <p className="mt-4 flex items-start gap-2.5 text-sm leading-relaxed text-slate-600">
                  <MapPin
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-slate-800"
                  />
                  <span>{SITE_CONFIG.storeAddress}</span>
                </p>
                <p className="mt-3 flex items-center gap-2.5 text-sm font-medium text-slate-950">
                  <Clock
                    aria-hidden="true"
                    className="size-4 shrink-0 text-slate-800"
                  />
                  <span>Jam buka: {SITE_CONFIG.openingHours}</span>
                </p>
              </div>
              <p className="mt-6 border-t border-border/80 pt-4 text-xs text-slate-600">
                {SITE_CONFIG.pickupPolicy}. Tidak tersedia layanan pengantaran.
              </p>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-800 p-6 text-white shadow-sm sm:p-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Kontak Admin
                </p>
                <h2 className="mt-2 text-2xl font-bold text-white">
                  Konfirmasi jadwal &amp; ketersediaan
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-200">
                  Hubungi admin langsung melalui WhatsApp untuk konfirmasi
                  ketersediaan tanggal, syarat sewa, jam ambil di toko, dan
                  pembayaran.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={contactWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-success px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-success-hover"
                >
                  <MessageCircle
                    aria-hidden="true"
                    className="size-4 shrink-0"
                  />
                  <span>Chat Admin via WhatsApp</span>
                </a>
                <LinkButton
                  href="/katalog"
                  variant="secondary"
                  className="min-h-12 border-slate-400/50 bg-slate-900/50 text-white hover:border-white hover:bg-white hover:text-slate-950"
                >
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

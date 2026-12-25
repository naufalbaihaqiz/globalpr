import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  MapPin,
  MessageCircle,
} from "lucide-react";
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
      "Setiap kamera, lensa, dan lampu dicek kondisinya secara menyeluruh sebelum diserahkan di toko.",
  },
  {
    label: "Transparan",
    title: "Tarif harian jelas",
    description:
      "Estimasi total dihitung otomatis berdasarkan jumlah unit dan durasi hari sewa inklusif.",
  },
  {
    label: "Pengambilan",
    title: "Ambil langsung di toko",
    description:
      "Pengambilan dan pengecekan alat dilakukan langsung di lokasi kami di Jakarta Selatan.",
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

async function FeaturedItemsSection() {
  const { items, categories, isPreviewData, error } =
    await getFeaturedCatalogData();

  const categoryNameById = new Map(categories.map((cat) => [cat.id, cat.name]));

  if (error) {
    return (
      <div className="rounded-2xl border border-danger-border bg-danger-soft p-6 text-sm text-danger">
        {error}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-8 text-center">
        <p className="text-sm text-muted">
          Belum ada barang unggulan yang ditampilkan.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {isPreviewData ? (
        <p className="rounded-xl border border-accent-border bg-accent-soft px-4 py-3 text-sm text-foreground">
          <span className="font-semibold text-accent">Mode pratinjau:</span>{" "}
          Menampilkan data contoh sementara karena koneksi database belum
          diatur.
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
          className="h-88 rounded-2xl border border-border bg-surface p-5 shadow-xs"
        >
          <div className="aspect-[5/4] w-full rounded-xl bg-surface-subtle" />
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
      {/* Hero */}
      <section
        aria-labelledby="hero-title"
        className="border-b border-border bg-surface pb-12 pt-10 sm:pb-16 sm:pt-14 lg:pb-20 lg:pt-16"
      >
        <Container className="grid items-center gap-10 md:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-14">
          <div>
            <p className="inline-flex items-center rounded-full border border-accent-border bg-accent-soft px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-accent">
              {SITE_CONFIG.locationShort} · Sewa Harian
            </p>
            <h1
              id="hero-title"
              className="mt-5 text-[clamp(2.4rem,5vw,4rem)] font-bold leading-[1.03] tracking-[-0.04em] text-foreground"
            >
              Sewa kamera &amp; lensa siap produksi.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
              Perlengkapan fotografi dan lighting terawat untuk fotografer dan
              penyelenggara event di Jakarta Selatan. Pilih alat dan tanggal
              sewa, lalu konfirmasi cepat lewat WhatsApp.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <LinkButton href="/katalog" variant="primary" className="min-h-12">
                <span>Lihat Katalog</span>
                <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
              </LinkButton>
              <LinkButton
                href="/booking"
                variant="secondary"
                className="min-h-12"
              >
                Cek Estimasi Sewa
              </LinkButton>
            </div>
          </div>
          <HeroPhoto />
        </Container>
      </section>

      {/* Keunggulan Layanan */}
      <section aria-labelledby="advantages-title" className="py-12 sm:py-16">
        <Container>
          <h2 id="advantages-title" className="sr-only">
            Keunggulan layanan
          </h2>

          <div className="grid gap-5 md:grid-cols-3">
            {SERVICE_HIGHLIGHTS.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-border bg-surface p-6 shadow-xs"
              >
                <p className="text-xs font-semibold uppercase tracking-widest text-accent">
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
        className="border-t border-border py-14 sm:py-20"
      >
        <Container>
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                Pilihan Populer
              </p>
              <h2
                id="featured-title"
                className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
              >
                Perlengkapan unggulan
              </h2>
              <p className="mt-2 text-sm text-muted sm:text-base">
                Unit favorit fotografer dan tim event, siap diambil di toko.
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

      {/* Cara Sewa */}
      <section className="border-t border-border bg-surface py-14 sm:py-20">
        <Container>
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">
              Alur Pemesanan
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Cara sewa di {SITE_CONFIG.shortName}
            </h2>
          </div>

          <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {RENTAL_STEPS.map((item) => (
              <li
                key={item.step}
                className="flex flex-col rounded-2xl border border-border bg-background p-6"
              >
                <span className="inline-flex size-10 items-center justify-center rounded-xl border border-accent-border bg-accent-soft font-heading text-sm font-bold text-accent tabular-nums">
                  {item.step}
                </span>
                <h3 className="mt-4 font-heading text-base font-bold text-foreground">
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
      <section className="border-t border-border py-14 sm:py-20">
        <Container>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                  Lokasi Toko
                </p>
                <h2 className="mt-2 text-2xl font-bold text-foreground">
                  {SITE_CONFIG.locationShort}
                </h2>
                <p className="mt-4 flex items-start gap-2.5 text-sm leading-relaxed text-muted">
                  <MapPin
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-accent"
                  />
                  <span>{SITE_CONFIG.storeAddress}</span>
                </p>
                <p className="mt-3 flex items-center gap-2.5 text-sm font-medium text-foreground">
                  <Clock
                    aria-hidden="true"
                    className="size-4 shrink-0 text-accent"
                  />
                  <span>Jam buka: {SITE_CONFIG.openingHours}</span>
                </p>
              </div>
              <p className="mt-6 border-t border-border pt-4 text-xs text-muted">
                {SITE_CONFIG.pickupPolicy}. Tidak tersedia layanan pengantaran.
              </p>
            </div>

            <div className="flex flex-col justify-between rounded-2xl bg-accent p-6 text-white shadow-sm sm:p-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-blue-100">
                  Kontak Admin
                </p>
                <h2 className="mt-2 text-2xl font-bold text-white">
                  Konfirmasi jadwal &amp; ketersediaan
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-blue-50">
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
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-success px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-success-hover"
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
                  className="min-h-12 border-white/30 bg-white/10 text-white hover:border-white hover:bg-white hover:text-accent"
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

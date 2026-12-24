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
      <div className="border-t border-border py-6 text-sm text-muted">
        {error}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="border-t border-border py-8">
        <p className="text-sm text-muted">
          Belum ada barang unggulan yang ditampilkan.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {isPreviewData ? (
        <p className="text-sm text-muted">
          Pratinjau dengan data contoh dan ilustrasi, bukan stok aktual.
        </p>
      ) : null}

      <div className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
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
    <p role="status" className="border-t border-border py-5 text-sm text-muted">Memuat perlengkapan unggulan…</p>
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
        className="pb-8 pt-9 sm:pb-12 sm:pt-12 lg:pb-14 lg:pt-16"
      >
        <Container className="grid items-center gap-8 md:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-12">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-muted">
              {SITE_CONFIG.locationShort} / Sewa harian
            </p>
            <h1
              id="hero-title"
              className="mt-4 text-[clamp(2.75rem,5.45vw,5.25rem)] font-bold leading-[0.96] tracking-[-0.065em]"
            >
              Rental kamera
              <br />
              &amp; lensa.
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-muted sm:mt-6 sm:text-lg">
              Kamera, lensa, dan lampu untuk pemotretan dan liputan. Pilih tanggal sewa, lalu ambil perlengkapan di toko.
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
                Cek Estimasi
              </LinkButton>
            </div>
          </div>
          <HeroPhoto />
        </Container>
      </section>

      {/* Keunggulan Layanan */}
      <section
        aria-labelledby="advantages-title"
        className="border-y border-border"
      >
        <Container>
          <h2 id="advantages-title" className="sr-only">Keunggulan layanan</h2>

          <div className="grid divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
            {SERVICE_HIGHLIGHTS.map((item) => (
              <div
                key={item.label}
                className="py-5 md:px-6 md:py-6 md:first:pl-0 md:last:pr-0"
              >
                <h3 className="font-heading text-base font-bold text-foreground">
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
              <h2
                id="featured-title"
                className="text-3xl font-bold tracking-tight sm:text-5xl"
              >
                Perlengkapan unggulan
              </h2>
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
        <Container className="grid gap-8 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
          <div className="max-w-xl">
            <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">
              Cara sewa
            </h2>
          </div>

          <ol className="divide-y divide-border border-y border-border">
            {RENTAL_STEPS.map((item) => (
              <li
                key={item.step}
                className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 gap-y-1 py-5 sm:grid-cols-[3rem_minmax(0,1fr)]"
              >
                <span aria-hidden="true" className="row-span-2 text-sm font-semibold tabular-nums text-muted">
                  {item.step}
                </span>
                <h3 className="font-heading text-base font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted">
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
          <div className="grid gap-8 md:grid-cols-2 md:gap-12">
            <div className="border-t border-border pt-5">
              <p className="text-sm font-semibold uppercase tracking-widest text-muted">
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

            <div className="flex flex-col justify-between border-t border-border pt-5">
              <div>
                <p className="text-sm font-semibold uppercase tracking-widest text-muted">
                  Kontak Admin
                </p>
                <h2 className="mt-2 text-xl font-bold text-foreground sm:text-2xl">
                  Konfirmasi sewa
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
                  className="inline-flex min-h-11 items-center justify-center gap-2 border border-foreground bg-foreground px-5 py-3 text-sm font-medium text-background hover:bg-muted"
                >
                  Chat Admin via WhatsApp <Arrow diagonal />
                </a>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}

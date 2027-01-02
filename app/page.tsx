import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  Calendar,
  Camera,
  Clock,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Tag,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ItemCard } from "@/components/catalog/ItemCard";
import { BrandMarquee } from "@/components/home/BrandMarquee";
import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SITE_CONFIG } from "@/lib/config";
import {
  getFeaturedCatalogData,
  getPublicCatalogData,
} from "@/lib/supabase/public";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const BENTO_BARS = [
  { height: "h-12", tone: "bg-slate-200" },
  { height: "h-20", tone: "bg-slate-600/80" },
  { height: "h-10", tone: "bg-white" },
  { height: "h-24", tone: "bg-slate-400/75" },
  { height: "h-16", tone: "bg-white" },
  { height: "h-20", tone: "bg-slate-600/70" },
] as const;

async function HeroFloatingStatsCard() {
  const { items, categories } = await getPublicCatalogData();
  const totalItems = items.length;
  const totalUnits = items.reduce((sum, item) => sum + item.stock, 0);
  const totalCategories = categories.length;

  return (
    <Link
      href="/katalog"
      className="group flex items-center gap-3.5 rounded-2xl border border-white/70 bg-white/95 p-3 text-slate-950 shadow-[0_20px_45px_rgba(6,20,27,0.35)] backdrop-blur-md transition-transform duration-200 hover:-translate-y-0.5 sm:max-w-[330px] sm:p-3.5"
    >
      <div className="studio-card-stage relative size-20 shrink-0 overflow-hidden rounded-xl border border-border/70">
        <Image
          src="/editorial/sony-a7ii-kit.png"
          alt="Sony A7 Mark II siap sewa di Fokus Rental Jakarta"
          fill
          sizes="80px"
          className="object-contain p-1.5 drop-shadow-[0_6px_8px_rgba(6,20,27,0.16)]"
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <p className="font-heading text-xl font-bold text-slate-950 tabular-nums">
            {totalUnits > 0 ? `${totalUnits} Unit` : `${totalItems} Alat`}
          </p>
          <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white transition-transform group-hover:translate-x-0.5">
            <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </span>
        </div>
        <p className="mt-0.5 text-xs leading-snug text-slate-600">
          {totalItems} perlengkapan lintas {totalCategories || 1} kategori siap
          sewa
        </p>
      </div>
    </Link>
  );
}

function HeroFloatingStatsFallback() {
  return (
    <div className="flex items-center gap-3.5 rounded-2xl border border-white/70 bg-white/95 p-3 text-slate-950 shadow-xl backdrop-blur-md sm:max-w-[330px] sm:p-3.5">
      <div className="studio-card-stage relative size-20 shrink-0 overflow-hidden rounded-xl border border-border/70">
        <Image
          src="/editorial/sony-a7ii-kit.png"
          alt="Sony A7 Mark II siap sewa"
          fill
          sizes="80px"
          className="object-contain p-1.5 drop-shadow-[0_6px_8px_rgba(6,20,27,0.16)]"
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-heading text-lg font-bold text-slate-950">
          Siap Produksi
        </p>
        <p className="mt-0.5 text-xs leading-snug text-slate-600">
          Kamera, lensa, dan lighting terawat siap sewa di Jakarta Selatan
        </p>
      </div>
    </div>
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
          Belum ada barang unggulan yang ditampilkan
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {isPreviewData ? (
        <p className="rounded-xl border border-accent-border bg-accent-soft px-4 py-3 text-sm text-slate-950">
          <span className="font-semibold">Mode pratinjau:</span> Menampilkan
          data contoh sementara karena koneksi database belum diatur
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

  const rentalSteps = [
    {
      title: "Pilih Kamera & Perlengkapan",
      description:
        "Telusuri katalog kamera, lensa, lighting, dan audio lalu pilih jumlah unit sesuai stok toko",
      href: "/katalog",
      external: false,
      icon: Camera,
    },
    {
      title: "Tentukan Tanggal & Jam Sewa",
      description:
        "Pilih tanggal sewa inklusif serta jam pengambilan dan pengembalian pukul 07.00–22.00 WIB",
      href: "/booking",
      external: false,
      icon: Calendar,
    },
    {
      title: "Lengkapi Form Sewa & Cek Estimasi",
      description:
        "Isi nama lengkap dan keperluan sewa sambil melihat estimasi tarif harian normal secara transparan",
      href: "/booking",
      external: false,
      icon: Calculator,
    },
    {
      title: "Tanya Ketersediaan & Atur Serah-Terima",
      description:
        "Kirim Form Sewa ke admin via WhatsApp untuk cek stok, konfirmasi promo, serta atur ambil di toko atau antar bila kurir tersedia",
      href: contactWhatsAppUrl,
      external: true,
      icon: MessageCircle,
    },
  ] as const;

  return (
    <div className="bg-background">
      {/* 1. Full-Bleed Cinematic Editorial Hero (Webflow Reference Style + Midnight Slate) */}
      <section aria-labelledby="hero-title" className="bg-surface pt-4 pb-2 sm:pt-6">
        <Container>
          <div className="relative isolate overflow-hidden rounded-[26px] border border-slate-800/30 bg-slate-950 shadow-[0_24px_60px_rgba(6,20,27,0.18)]">
            {/* Full-color studio camera background photo */}
            <Image
              src="/fokus-hero.webp"
              alt="Perlengkapan kamera profesional siap produksi di Fokus Rental Jakarta"
              fill
              priority
              sizes="(min-width: 1280px) 1216px, 100vw"
              className="object-cover object-center"
            />
            {/* Midnight Slate atmospheric gradient overlay */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#06141B]/92 via-[#11212D]/74 to-[#253745]/35"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#06141B]/75 via-transparent to-[#06141B]/25"
            />

            <div className="relative flex min-h-[470px] flex-col justify-between gap-10 p-6 sm:min-h-[540px] sm:p-10 lg:min-h-[580px] lg:p-14">
              {/* Hero Left Copy */}
              <div className="max-w-xl pt-2 sm:pt-6">
                <p className="inline-flex items-center rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-medium tracking-wide text-slate-200 backdrop-blur-sm">
                  {SITE_CONFIG.locationShort} · Rental Kamera &amp; Lighting
                </p>

                <h1
                  id="hero-title"
                  className="mt-5 font-heading text-[clamp(2.25rem,5vw,3.9rem)] font-bold leading-[1.04] tracking-[-0.03em] text-white"
                >
                  Perlengkapan Kamera Siap Produksi
                </h1>

                <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-200/90 sm:text-base">
                  Kamera mirrorless, lensa pro, dan lighting terawat untuk
                  fotografer dan penyelenggara event. Pilih alat, cek estimasi,
                  lalu konfirmasi cepat via WhatsApp
                </p>

                {/* Signature Webflow White Capsule CTA with Dark Arrow Circle */}
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    href="/katalog"
                    className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-white py-1.5 pr-2 pl-5 text-sm font-semibold text-slate-950 shadow-md transition-colors hover:bg-slate-200"
                  >
                    <span>Lihat Katalog Alat</span>
                    <span
                      aria-hidden="true"
                      className="flex size-8 items-center justify-center rounded-full bg-slate-950 text-white transition-transform group-hover:translate-x-0.5"
                    >
                      <ArrowRight className="size-4" />
                    </span>
                  </Link>

                  <Link
                    href="/booking"
                    className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/30 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:border-white/60 hover:bg-white/20"
                  >
                    Cek Estimasi Sewa
                  </Link>
                </div>
              </div>

              {/* Bottom-Right Floating Highlight Card (exact Webflow reference detail) */}
              <div className="flex justify-start lg:justify-end">
                <Suspense fallback={<HeroFloatingStatsFallback />}>
                  <HeroFloatingStatsCard />
                </Suspense>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Scrolling Camera Brand Marquee */}
      <BrandMarquee />

      {/* 2b. Pengumuman Promo Sewa (Midnight Slate Banner) */}
      <section aria-labelledby="promo-title" className="bg-surface pt-10 sm:pt-12">
        <Container>
          <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-r from-[#06141B] via-[#11212D] to-[#253745] p-6 text-white shadow-sm sm:p-8 lg:p-10">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-slate-200">
                  <Tag aria-hidden="true" className="size-3.5 text-slate-200" />
                  Promo Sewa Spesial
                </span>
                <h2
                  id="promo-title"
                  className="mt-3.5 font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl"
                >
                  Sewa 2 Hari, Gratis Tambahan 1 Hari
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-200/90 sm:text-base">
                  Manfaatkan tambahan 1 hari sewa gratis untuk pemesanan minimal
                  2 hari. Perhitungan promo dikonfirmasi langsung oleh admin
                  melalui WhatsApp saat cek ketersediaan alat
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <Link
                  href="/katalog"
                  className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-white py-1.5 pr-2 pl-5 text-sm font-semibold text-slate-950 shadow-sm transition-colors hover:bg-slate-200"
                >
                  <span>Pilih Alat di Katalog</span>
                  <span
                    aria-hidden="true"
                    className="flex size-8 items-center justify-center rounded-full bg-slate-950 text-white transition-transform group-hover:translate-x-0.5"
                  >
                    <ArrowRight className="size-4" />
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 3. Asymmetric 3-Column Bento Features (Webflow Reference Section) */}
      <section
        aria-labelledby="features-title"
        className="bg-surface py-16 sm:py-20"
      >
        <Container>
          {/* Split Header: Small Pill Tag Left — Two-Tone Editorial Heading Right */}
          <div className="grid gap-4 md:grid-cols-12 md:items-end">
            <div className="md:col-span-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3.5 py-1 text-xs font-medium text-slate-600">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-slate-900"
                />
                Keunggulan
              </span>
            </div>
            <div className="md:col-span-8 md:text-right">
              <h2
                id="features-title"
                className="font-heading text-3xl font-bold leading-[1.12] text-slate-950 sm:text-4xl"
              >
                Standar Studio,{" "}
                <span className="text-slate-400">
                  Siap untuk Setiap Produksi
                </span>
              </h2>
            </div>
          </div>

          {/* 3-Card Bento Grid */}
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {/* Bento Card 1: Light Studio Mist Card with Stat */}
            <div className="flex min-h-[280px] flex-col justify-between rounded-2xl border border-border/90 bg-background p-6 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-heading text-lg font-bold leading-snug text-slate-950">
                    Unit Terawat &amp; Dicek Berkala
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Setiap kamera, lensa, dan lampu diperiksa sensor, tombol,
                    dan kelengkapannya sebelum diserahkan
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-slate-900"
                >
                  <ShieldCheck className="size-5" />
                </span>
              </div>

              <div className="mt-8 flex items-baseline gap-3 border-t border-border/80 pt-5">
                <span className="font-heading text-3xl font-bold text-slate-950 tabular-nums">
                  100%
                </span>
                <span className="text-xs leading-snug text-slate-600">
                  Pengecekan fungsi langsung saat serah-terima di toko
                </span>
              </div>
            </div>

            {/* Bento Card 2: Photographic Visual Card */}
            <div className="relative isolate flex min-h-[280px] flex-col justify-between overflow-hidden rounded-2xl border border-slate-800/30 bg-slate-800 p-6 text-white sm:p-7">
              <Image
                src="/editorial/camera-b.webp"
                alt="Serah-terima kamera di Fokus Rental Jakarta"
                fill
                sizes="(min-width: 768px) 33vw, 100vw"
                className="object-cover object-center opacity-70"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-[#06141B]/80 via-[#11212D]/45 to-[#06141B]/75"
              />

              <div className="relative">
                <h3 className="font-heading text-lg font-bold leading-snug text-white">
                  Ambil di Toko atau Diantar
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-200/90">
                  Cek langsung kondisi alat bersama tim kami di lokasi Jakarta
                  Selatan, atau tanyakan opsi pengantaran ke admin bila kurir
                  tersedia
                </p>
              </div>

              <div className="relative mt-8">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-950 shadow-xs">
                  <MapPin aria-hidden="true" className="size-3.5 text-slate-800" />
                  <span>{SITE_CONFIG.locationShort}</span>
                </span>
              </div>
            </div>

            {/* Bento Card 3: Deep Midnight Slate Navy Card with Architectural Bar Visual */}
            <div className="flex min-h-[280px] flex-col justify-between overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 p-6 text-white sm:p-7">
              <div>
                <p className="font-heading text-4xl font-bold tracking-tight text-white tabular-nums">
                  0%
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                  Biaya tersembunyi. Tarif harian inklusif dihitung otomatis
                  sebelum Anda menghubungi admin
                </p>
              </div>

              {/* Clean architectural vertical bar graphic in Midnight Slate shades */}
              <div
                aria-hidden="true"
                className="mt-6 flex items-end justify-between gap-2.5 pt-2"
              >
                {BENTO_BARS.map((bar, index) => (
                  <div
                    key={index}
                    className={`w-full rounded-t-lg ${bar.height} ${bar.tone}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 4. Split 2-Column Rental Workflow Section (Webflow Reference Section) */}
      <section
        aria-labelledby="workflow-title"
        className="border-t border-border/80 bg-surface py-16 sm:py-20"
      >
        <Container>
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
            {/* Left Column: Heading, Dark Pill CTA, Twin Studio Photos */}
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3.5 py-1 text-xs font-medium text-slate-600">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-slate-900"
                />
                Alur Sewa
              </span>

              <h2
                id="workflow-title"
                className="mt-4 font-heading text-3xl font-bold leading-[1.12] text-slate-950 sm:text-4xl"
              >
                Sewa Praktis untuk Fotografer &amp; Event
              </h2>

              <div className="mt-6">
                <Link
                  href="/katalog"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-slate-950"
                >
                  <span>Jelajahi Semua Alat</span>
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </div>

              {/* Twin Studio Product Previews (Real Catalog Gear - Transparent PNG) */}
              <div className="mt-8 grid grid-cols-2 gap-3.5">
                <Link
                  href="/katalog"
                  className="group studio-card-stage flex aspect-[4/3] flex-col overflow-hidden rounded-2xl border border-border/80 p-3 transition-colors hover:border-slate-800/40 sm:p-3.5"
                >
                  <div className="relative flex-1">
                    <Image
                      src="/editorial/sony-a7ii-kit.png"
                      alt="Sony A7 Mark II + Sony FE 28-70mm tersedia untuk disewa"
                      fill
                      sizes="(min-width: 1024px) 240px, 46vw"
                      className="object-contain p-1 drop-shadow-[0_10px_14px_rgba(6,20,27,0.16)] transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                  </div>
                  <p className="mt-1.5 truncate text-center text-[11px] font-semibold text-slate-700">
                    Sony A7 Mark II + 28-70mm
                  </p>
                </Link>
                <Link
                  href="/katalog"
                  className="group studio-card-stage flex aspect-[4/3] flex-col overflow-hidden rounded-2xl border border-border/80 p-3 transition-colors hover:border-slate-800/40 sm:p-3.5"
                >
                  <div className="relative flex-1">
                    <Image
                      src="/editorial/godox-sl60w.png"
                      alt="Godox SL60W tersedia untuk disewa"
                      fill
                      sizes="(min-width: 1024px) 240px, 46vw"
                      className="object-contain p-1 drop-shadow-[0_10px_14px_rgba(6,20,27,0.16)] transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                  </div>
                  <p className="mt-1.5 truncate text-center text-[11px] font-semibold text-slate-700">
                    Godox SL60W
                  </p>
                </Link>
              </div>
            </div>

            {/* Right Column: Clean Hairline-Separated Interactive List */}
            <div className="divide-y divide-border/85 border-y border-border/85 lg:col-span-7">
              {rentalSteps.map((step) => {
                const Icon = step.icon;
                const rowClass =
                  "group flex items-start justify-between gap-4 py-5 transition-colors hover:bg-background/60 sm:px-3";

                const inner = (
                  <>
                    <div className="flex items-start gap-4 min-w-0">
                      <span
                        aria-hidden="true"
                        className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-background text-slate-800 transition-colors group-hover:border-slate-900 group-hover:bg-slate-900 group-hover:text-white"
                      >
                        <Icon className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-heading text-base font-bold text-slate-950">
                          {step.title}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-slate-600">
                          {step.description}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="mt-1 size-5 shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-slate-950"
                    />
                  </>
                );

                return step.external ? (
                  <a
                    key={step.title}
                    href={step.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={rowClass}
                  >
                    {inner}
                  </a>
                ) : (
                  <Link key={step.title} href={step.href} className={rowClass}>
                    {inner}
                  </Link>
                );
              })}
            </div>
          </div>
        </Container>
      </section>

      {/* 5. Perlengkapan Unggulan (Live Supabase Catalog) */}
      <section
        id="unggulan"
        aria-labelledby="featured-title"
        className="border-t border-border/80 bg-background py-16 sm:py-20"
      >
        <Container>
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1 text-xs font-medium text-slate-600">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-slate-900"
                />
                Pilihan Populer
              </span>
              <h2
                id="featured-title"
                className="mt-3 text-3xl font-bold text-slate-950 sm:text-4xl"
              >
                Perlengkapan unggulan
              </h2>
              <p className="mt-2 text-sm text-slate-600 sm:text-base">
                Unit favorit fotografer dan tim event, siap dipilih langsung ke
                daftar booking
              </p>
            </div>
            <LinkButton
              href="/katalog"
              variant="secondary"
              className="self-start rounded-full sm:self-auto"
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

      {/* 6. Lokasi & Kontak Admin */}
      <section className="border-t border-border/80 bg-surface py-16 sm:py-20">
        <Container>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="flex flex-col justify-between rounded-2xl border border-border bg-background p-6 sm:p-8">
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
                <div className="mt-5">
                  <a
                    href={SITE_CONFIG.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold text-slate-900 shadow-2xs transition-colors hover:border-slate-900 hover:bg-slate-900 hover:text-white"
                  >
                    <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
                    <span>Buka di Google Maps</span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-3.5 shrink-0"
                    />
                  </a>
                </div>
              </div>
              <p className="mt-6 border-t border-border/80 pt-4 text-xs text-slate-600">
                {SITE_CONFIG.pickupPolicy} (konfirmasi bersama admin via
                WhatsApp)
              </p>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-6 text-white shadow-sm sm:p-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Kontak Admin
                </p>
                <h2 className="mt-2 text-2xl font-bold text-white">
                  Konfirmasi jadwal &amp; ketersediaan
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-200">
                  Hubungi admin langsung melalui WhatsApp untuk konfirmasi
                  ketersediaan tanggal, syarat sewa, pengambilan atau
                  pengantaran, dan pembayaran
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={contactWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-success px-6 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-success-hover"
                >
                  <MessageCircle
                    aria-hidden="true"
                    className="size-4 shrink-0"
                  />
                  <span>Chat Admin via WhatsApp</span>
                </a>
                <Link
                  href="/katalog"
                  className="inline-flex min-h-12 items-center justify-center rounded-full border border-slate-400/50 bg-slate-800/70 px-6 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white hover:text-slate-950"
                >
                  Buka Katalog
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}

"use client";

import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useBooking } from "@/components/booking/BookingProvider";
import { Button, LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SITE_CONFIG, formatRupiah } from "@/lib/config";
import { clampQuantityToStock } from "@/lib/pricing";
import { getItemImagePublicUrl } from "@/lib/supabase/storage";
import type { Category, Item } from "@/lib/types";

const FALLBACK_STUDIO_PHOTOS = [
  "/editorial/camera-a.webp",
  "/editorial/camera-b.webp",
  "/editorial/lens.webp",
  "/editorial/strobe.webp",
];

const EXAMPLE_PHOTOS: Record<string, string> = {
  "sample-item-a7iv": "/editorial/camera-a.webp",
  "sample-item-r6ii": "/editorial/camera-b.webp",
  "sample-item-2470gm2": "/editorial/lens.webp",
  "sample-item-ad600pro": "/editorial/strobe.webp",
};

interface HeroGearShowcaseProps {
  items: Item[];
  categories: Category[];
  isPreviewData: boolean;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function HeroGearShowcase({
  items,
  categories,
  isPreviewData,
}: HeroGearShowcaseProps) {
  const { quantities, incrementItem, decrementItem } = useBooking();
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const showcaseItems = items.slice(0, 6);
  const totalSlides = showcaseItems.length;
  const safeIndex = totalSlides > 0 ? activeIndex % totalSlides : 0;
  const activeItem = showcaseItems[safeIndex] ?? null;

  const categoryNameById = new Map(categories.map((cat) => [cat.id, cat.name]));

  const handlePrev = () => {
    if (totalSlides <= 1) return;
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const handleNext = () => {
    if (totalSlides <= 1) return;
    setActiveIndex((prev) => (prev + 1) % totalSlides);
  };

  // Fallback hero if catalog has zero active items yet
  if (!activeItem) {
    return (
      <section
        aria-labelledby="hero-title"
        className="studio-stage border-b border-border/80 py-14 sm:py-20"
      >
        <Container className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="relative mx-auto aspect-[4/3] max-w-lg overflow-hidden rounded-2xl border border-border/70 bg-white/80 p-4 shadow-[0_18px_40px_rgba(6,20,27,0.08)]">
              <Image
                src="/fokus-hero.webp"
                alt="Perlengkapan kamera Fokus Rental Jakarta"
                fill
                priority
                sizes="(min-width: 1024px) 520px, 100vw"
                className="object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-600">
              {SITE_CONFIG.locationShort} · Showroom Sewa Kamera
            </p>
            <h1
              id="hero-title"
              className="mt-3 text-[clamp(2.2rem,4.6vw,3.6rem)] font-bold leading-[1.05] text-slate-950"
            >
              Sewa kamera &amp; lensa siap produksi.
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-600">
              Perlengkapan fotografi dan lighting terawat untuk fotografer dan
              penyelenggara event di Jakarta Selatan. Pilih alat dan tanggal
              sewa, lalu konfirmasi cepat lewat WhatsApp.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <LinkButton href="/katalog" variant="primary" className="min-h-12">
                <span>Jelajahi Katalog</span>
                <ArrowRight aria-hidden="true" className="size-4" />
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
        </Container>
      </section>
    );
  }

  const categoryName = activeItem.category_id
    ? (categoryNameById.get(activeItem.category_id) ?? "Perlengkapan Studio")
    : "Perlengkapan Studio";

  const rawSelected = quantities[activeItem.id] ?? 0;
  const selectedQuantity = clampQuantityToStock(rawSelected, activeItem.stock);
  const isOutOfStock = activeItem.stock <= 0;

  const uploadedUrl = getItemImagePublicUrl(activeItem.image_path);
  const fallbackPhoto =
    (isPreviewData ? EXAMPLE_PHOTOS[activeItem.id] : undefined) ??
    FALLBACK_STUDIO_PHOTOS[safeIndex % FALLBACK_STUDIO_PHOTOS.length];
  const resolvedPhoto =
    uploadedUrl && !failedImages[uploadedUrl] ? uploadedUrl : fallbackPhoto;

  const cleanDescription = activeItem.description
    ? isPreviewData
      ? activeItem.description.replace(/^\[CONTOH\]\s*/, "")
      : activeItem.description
    : "Unit terawat dan diperiksa menyeluruh sebelum pengambilan di toko Fokus Rental Jakarta.";

  const progressPercent =
    totalSlides > 1 ? Math.round(((safeIndex + 1) / totalSlides) * 100) : 100;

  return (
    <section
      aria-labelledby="hero-title"
      className="studio-stage relative overflow-hidden border-b border-border/80"
    >
      <Container className="relative py-10 sm:py-14 lg:py-20">
        {/* Main 2-Column Showroom Stage */}
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12 xl:pr-10">
          {/* Left: Floating Full-Color Equipment Visual */}
          <div className="relative lg:col-span-6">
            <div className="relative mx-auto aspect-[4/3] w-full max-w-[520px]">
              {/* Soft studio floor contact glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 bottom-3 h-8 rounded-full bg-slate-950/12 blur-2xl"
              />
              <Image
                key={activeItem.id}
                src={resolvedPhoto}
                alt={activeItem.name}
                fill
                priority
                sizes="(min-width: 1024px) 520px, 100vw"
                className="object-contain p-3 drop-shadow-[0_24px_30px_rgba(6,20,27,0.16)] transition-all duration-300 sm:p-5"
                onError={() => {
                  if (uploadedUrl) {
                    setFailedImages((prev) => ({
                      ...prev,
                      [uploadedUrl]: true,
                    }));
                  }
                }}
              />
            </div>
          </div>

          {/* Right: Editorial Gear Info + Specs Strip + Price & CTA */}
          <div className="min-w-0 lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
              {categoryName}
            </p>

            <h1
              id="hero-title"
              className="mt-2 font-heading text-[clamp(2rem,4.4vw,3.35rem)] font-bold leading-[1.06] text-slate-950"
            >
              {activeItem.name}
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-600 sm:text-base">
              {cleanDescription}
            </p>

            {/* Horizontal Rental Facts Strip (Nikon-style spec bar) */}
            <div className="mt-6">
              <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
                <div>
                  <p className="font-heading text-sm font-bold text-slate-950 tabular-nums">
                    {isOutOfStock ? "0 unit" : `${activeItem.stock} unit`}
                  </p>
                  <p className="text-[11px] font-medium text-slate-400">
                    Stok toko
                  </p>
                </div>
                <div>
                  <p className="font-heading text-sm font-bold text-slate-950">
                    Inklusif
                  </p>
                  <p className="text-[11px] font-medium text-slate-400">
                    Hitung harian
                  </p>
                </div>
                <div>
                  <p className="font-heading text-sm font-bold text-slate-950">
                    Di Toko
                  </p>
                  <p className="text-[11px] font-medium text-slate-400">
                    Jakarta Selatan
                  </p>
                </div>
                <div>
                  <p className="font-heading text-sm font-bold text-slate-950">
                    Siap Pakai
                  </p>
                  <p className="text-[11px] font-medium text-slate-400">
                    Dicek berkala
                  </p>
                </div>
              </div>

              {/* Thin progress accent hairline */}
              <div className="mt-4 h-[2px] w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-slate-800 transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Dual Price Box + Primary CTA Row */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <div className="inline-flex min-h-12 items-center rounded-lg border border-slate-800/40 bg-white px-5 py-2.5 shadow-2xs">
                <span className="font-heading text-base font-bold text-slate-950 tabular-nums sm:text-lg">
                  {formatRupiah(activeItem.price_per_day)}
                </span>
                <span className="ml-1.5 text-xs font-medium text-slate-600">
                  / hari
                </span>
              </div>

              {isOutOfStock ? (
                <LinkButton
                  href="/katalog"
                  variant="secondary"
                  className="min-h-12"
                >
                  <span>Lihat Alat Lain</span>
                  <ArrowRight aria-hidden="true" className="size-4" />
                </LinkButton>
              ) : selectedQuantity === 0 ? (
                <Button
                  variant="primary"
                  onClick={() => incrementItem(activeItem.id, activeItem.stock)}
                  className="min-h-12 px-6"
                >
                  <span>Tambah ke Booking</span>
                  <Plus aria-hidden="true" className="size-4 shrink-0" />
                </Button>
              ) : (
                <div className="flex flex-wrap items-center gap-2.5">
                  <div
                    className="inline-flex min-h-12 items-center rounded-lg border border-slate-900 bg-white"
                    aria-label={`Jumlah unit ${activeItem.name}`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        decrementItem(activeItem.id, activeItem.stock)
                      }
                      aria-label={`Kurangi jumlah ${activeItem.name}`}
                      className="flex h-12 w-11 items-center justify-center rounded-l-lg text-slate-900 transition-colors hover:bg-slate-900 hover:text-white cursor-pointer"
                    >
                      <Minus aria-hidden="true" className="size-4" />
                    </button>
                    <span className="min-w-9 text-center text-sm font-bold text-slate-950 tabular-nums">
                      {selectedQuantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        incrementItem(activeItem.id, activeItem.stock)
                      }
                      disabled={selectedQuantity >= activeItem.stock}
                      aria-label={`Tambah jumlah ${activeItem.name}`}
                      className="flex h-12 w-11 items-center justify-center rounded-r-lg text-slate-900 transition-colors enabled:hover:bg-slate-900 enabled:hover:text-white disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
                    >
                      <Plus aria-hidden="true" className="size-4" />
                    </button>
                  </div>

                  <LinkButton
                    href="/booking"
                    variant="primary"
                    className="min-h-12 px-5"
                  >
                    <span>Lanjut Booking</span>
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </LinkButton>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Edge Vertical Slide Indicator (Desktop xl+) */}
        {totalSlides > 1 ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-4 hidden -translate-y-1/2 flex-col items-center gap-3 xl:flex"
          >
            <span className="font-heading text-xs font-bold text-slate-950 tabular-nums">
              {pad2(safeIndex + 1)}
            </span>
            <div className="relative h-28 w-[2px] overflow-hidden rounded-full bg-slate-200">
              <div
                className="w-full rounded-full bg-slate-900 transition-all duration-300"
                style={{ height: `${progressPercent}%` }}
              />
            </div>
            <span className="font-heading text-xs font-medium text-slate-400 tabular-nums">
              {pad2(totalSlides)}
            </span>
          </div>
        ) : null}

        {/* Bottom Showroom Bar: Quick Katalog Link — Scroll Cue — Prev/Next Switcher */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border/60 pt-5 sm:mt-12">
          <Link
            href="/katalog"
            className="inline-flex min-h-10 items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-800 transition-colors hover:text-slate-950"
          >
            <span>Lihat Semua Katalog</span>
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>

          <a
            href="#unggulan"
            aria-label="Gulir ke perlengkapan unggulan"
            className="hidden size-10 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-white hover:text-slate-950 md:inline-flex"
          >
            <ChevronDown aria-hidden="true" className="size-5" />
          </a>

          {totalSlides > 1 ? (
            <div className="inline-flex items-center overflow-hidden rounded-lg border border-border bg-white shadow-xs">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Barang unggulan sebelumnya"
                className="inline-flex min-h-10 items-center gap-1.5 px-3.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-surface-subtle hover:text-slate-950 cursor-pointer"
              >
                <ChevronLeft aria-hidden="true" className="size-4" />
                <span>Prev</span>
              </button>
              <span className="border-x border-border/70 px-2.5 text-[11px] font-semibold text-slate-400 tabular-nums xl:hidden">
                {pad2(safeIndex + 1)}/{pad2(totalSlides)}
              </span>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Barang unggulan berikutnya"
                className="inline-flex min-h-10 items-center gap-1.5 border-l border-border/70 px-3.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-surface-subtle hover:text-slate-950 xl:border-l cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight aria-hidden="true" className="size-4" />
              </button>
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}

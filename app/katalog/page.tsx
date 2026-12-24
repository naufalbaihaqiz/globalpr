import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogClient } from "@/components/catalog/CatalogClient";
import { Container } from "@/components/ui/Container";
import { SITE_CONFIG } from "@/lib/config";
import { getPublicCatalogData } from "@/lib/supabase/public";

export const metadata: Metadata = {
  title: "Katalog",
  description: `Daftar kamera, lensa, lighting, dan perlengkapan fotografi yang tersedia untuk disewa di ${SITE_CONFIG.name}.`,
};

async function CatalogContent() {
  const { categories, items, isPreviewData, error } =
    await getPublicCatalogData();

  if (error) {
    return (
      <div className="rounded-2xl border border-danger-border bg-danger-soft p-6 text-sm text-danger">
        {error}
      </div>
    );
  }

  return (
    <CatalogClient
      categories={categories}
      items={items}
      isPreviewData={isPreviewData}
    />
  );
}

function CatalogSkeleton() {
  return (
    <div className="space-y-8">
      <div className="h-28 rounded-2xl border border-border bg-surface" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((slot) => (
          <div
            key={slot}
            className="h-88 rounded-2xl border border-border bg-surface p-5"
          />
        ))}
      </div>
    </div>
  );
}

export default function CatalogPage() {
  return (
    <section className="py-10 sm:py-16">
      <Container>
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            Katalog Perlengkapan
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Pilih Kamera &amp; Perlengkapan
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            Pilih beberapa barang sekaligus sesuai stok yang dimiliki toko.
            Pilihan kamu tersimpan otomatis dan bisa langsung dilanjutkan ke
            halaman booking.
          </p>
        </div>

        <Suspense fallback={<CatalogSkeleton />}>
          <CatalogContent />
        </Suspense>
      </Container>
    </section>
  );
}

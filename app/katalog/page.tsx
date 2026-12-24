import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogClient } from "@/components/catalog/CatalogClient";
import { Container } from "@/components/ui/Container";
import { getPublicCatalogData } from "@/lib/supabase/public";

export const metadata: Metadata = {
  title: "Katalog",
  description:
    "Daftar kamera, lensa, lighting, dan perlengkapan fotografi yang tersedia untuk disewa di Fokus Photo Rental Jakarta Selatan.",
};

async function CatalogContent() {
  const { categories, items, isPreviewData, error } =
    await getPublicCatalogData();

  if (error) {
    return (
      <div role="status" className="border-t border-border py-6 text-sm text-muted">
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
    <p role="status" className="border-t border-border py-5 text-sm text-muted">Memuat katalog…</p>
  );
}

export default function CatalogPage() {
  return (
    <section className="py-10 sm:py-16">
      <Container>
        <div className="mb-8 grid items-end gap-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,0.6fr)] md:gap-10">
          <h1 className="text-5xl font-bold leading-none tracking-[-0.06em] text-foreground sm:text-7xl">
            Katalog
          </h1>
          <p className="max-w-xs text-sm leading-relaxed text-muted sm:text-base md:justify-self-end">
            Kamera, lensa, lampu, dan audio. Pilih jumlah unit sebelum menentukan tanggal sewa.
          </p>
        </div>

        <Suspense fallback={<CatalogSkeleton />}>
          <CatalogContent />
        </Suspense>
      </Container>
    </section>
  );
}

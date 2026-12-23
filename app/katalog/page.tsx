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
      <div className="rounded-xl border border-border p-6 text-sm text-muted">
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
      <div className="h-28 rounded-xl border border-border" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((slot) => (
          <div key={slot} className="h-80 rounded-xl border border-border p-5" />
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
          <p className="text-sm font-semibold uppercase tracking-widest text-muted">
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

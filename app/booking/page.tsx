import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingClient } from "@/components/booking/BookingClient";
import { Container } from "@/components/ui/Container";
import { getPublicCatalogData } from "@/lib/supabase/public";

export const metadata: Metadata = {
  title: "Booking",
  description:
    "Atur jumlah unit dan tanggal sewa, lihat estimasi total harga, lalu kirim pesanan ke WhatsApp admin.",
};

async function BookingContent() {
  const { items, isPreviewData, error } = await getPublicCatalogData();

  if (error) {
    return (
      <div role="status" className="border-t border-border py-6 text-sm text-muted">
        {error}
      </div>
    );
  }

  return <BookingClient items={items} isPreviewData={isPreviewData} />;
}

function BookingSkeleton() {
  return (
    <p role="status" className="border-t border-border py-5 text-sm text-muted">Memuat pilihan sewa…</p>
  );
}

export default function BookingPage() {
  return (
    <section className="py-10 sm:py-16">
      <Container>
        <div className="mb-8 grid items-end gap-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,0.6fr)] md:gap-10">
          <h1 className="text-5xl font-bold leading-none tracking-[-0.06em] text-foreground sm:text-7xl">
            Booking
          </h1>
          <p className="max-w-xs text-sm leading-relaxed text-muted sm:text-base md:justify-self-end">
            Periksa barang, tanggal, dan estimasi sebelum menghubungi admin.
          </p>
        </div>

        <Suspense fallback={<BookingSkeleton />}>
          <BookingContent />
        </Suspense>
      </Container>
    </section>
  );
}

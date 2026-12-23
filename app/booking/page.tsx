import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingClient } from "@/components/booking/BookingClient";
import { Container } from "@/components/ui/Container";
import { getPublicCatalogData } from "@/lib/supabase/public";

export const metadata: Metadata = {
  title: "Booking",
  description:
    "Atur jumlah unit dan tanggal sewa, lihat estimasi harga promo 3 hari bayar 2, lalu kirim pesanan ke WhatsApp admin.",
};

async function BookingContent() {
  const { items, isPreviewData, error } = await getPublicCatalogData();

  if (error) {
    return (
      <div className="rounded-xl border border-border p-6 text-sm text-muted">
        {error}
      </div>
    );
  }

  return <BookingClient items={items} isPreviewData={isPreviewData} />;
}

function BookingSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="h-72 rounded-xl border border-border lg:col-span-7" />
      <div className="h-96 rounded-2xl border border-border lg:col-span-5" />
    </div>
  );
}

export default function BookingPage() {
  return (
    <section className="py-10 sm:py-16">
      <Container>
        <div className="mb-8 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-muted">
            Ringkasan Sewa
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Booking &amp; Estimasi Harga
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            Periksa kembali daftar barang, sesuaikan jumlah unit dan tanggal
            sewa, lalu kirim ke WhatsApp admin untuk konfirmasi.
          </p>
        </div>

        <Suspense fallback={<BookingSkeleton />}>
          <BookingContent />
        </Suspense>
      </Container>
    </section>
  );
}

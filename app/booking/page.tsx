import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingClient } from "@/components/booking/BookingClient";
import { Container } from "@/components/ui/Container";
import { getPublicCatalogData } from "@/lib/supabase/public";

export const metadata: Metadata = {
  title: "Booking",
  description:
    "Lengkapi Form Sewa, pilih tanggal (maks. 6 hari) & jam 07.00–22.00 WIB, lalu tanya ketersediaan alat ke admin via WhatsApp.",
};

async function BookingContent() {
  const { items, isPreviewData, error } = await getPublicCatalogData();

  if (error) {
    return (
      <div className="rounded-2xl border border-danger-border bg-danger-soft p-6 text-sm text-danger">
        {error}
      </div>
    );
  }

  return <BookingClient items={items} isPreviewData={isPreviewData} />;
}

function BookingSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="h-72 rounded-xl border border-border bg-surface lg:col-span-7" />
      <div className="h-96 rounded-xl border border-border bg-surface lg:col-span-5" />
    </div>
  );
}

export default function BookingPage() {
  return (
    <section className="py-10 sm:py-16">
      <Container>
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
            Form Sewa
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-950 sm:text-4xl">
            Booking &amp; Form Sewa Alat
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Lengkapi daftar unit, tanggal sewa (maksimal 6 hari), jam
            pengambilan/pengembalian (07.00–22.00 WIB), dan data penyewa, lalu
            tanyakan ketersediaan alat ke admin via WhatsApp.
          </p>
        </div>

        <Suspense fallback={<BookingSkeleton />}>
          <BookingContent />
        </Suspense>
      </Container>
    </section>
  );
}

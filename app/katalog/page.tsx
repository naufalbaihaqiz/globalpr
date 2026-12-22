import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Katalog",
};

export default function CatalogPage() {
  return (
    <section className="py-12 sm:py-16">
      <Container>
        <p className="text-xs font-medium uppercase tracking-widest text-[#555555]">
          Katalog Perlengkapan
        </p>
        <h1 className="mt-3 text-2xl font-semibold text-[#111111] sm:text-3xl">
          Daftar Barang Sewa
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#555555]">
          Halaman katalog dengan filter kategori dan pencarian nama akan
          dilengkapi pada Tahap 3 setelah skema database Supabase siap.
        </p>
      </Container>
    </section>
  );
}

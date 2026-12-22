import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Panel Admin",
};

export default function AdminDashboardPage() {
  return (
    <section className="py-12 sm:py-16">
      <Container>
        <p className="text-xs font-medium uppercase tracking-widest text-[#555555]">
          Area Admin
        </p>
        <h1 className="mt-3 text-2xl font-semibold text-[#111111] sm:text-3xl">
          Kelola Kategori &amp; Barang
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#555555]">
          Proteksi sesi admin di server serta pengelolaan kategori, barang, dan
          unggah foto akan dilengkapi pada Tahap 5.
        </p>
      </Container>
    </section>
  );
}

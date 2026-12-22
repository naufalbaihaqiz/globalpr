import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Booking",
};

export default function BookingPage() {
  return (
    <section className="py-12 sm:py-16">
      <Container>
        <p className="text-xs font-medium uppercase tracking-widest text-[#555555]">
          Ringkasan Sewa
        </p>
        <h1 className="mt-3 text-2xl font-semibold text-[#111111] sm:text-3xl">
          Booking &amp; Estimasi Harga
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#555555]">
          Pilihan barang, tanggal sewa, perhitungan estimasi promo 3 hari bayar
          2, serta tombol kirim ke WhatsApp admin akan dilengkapi pada Tahap 4.
        </p>
      </Container>
    </section>
  );
}

import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SITE_CONFIG } from "@/lib/config";

export default function HomePage() {
  return (
    <div className="bg-[#FFFFFF]">
      <section className="border-b border-[#E5E5E5] py-16 sm:py-24">
        <Container className="max-w-4xl">
          <p className="text-xs font-medium uppercase tracking-widest text-[#555555]">
            {SITE_CONFIG.locationShort} · {SITE_CONFIG.pickupPolicy}
          </p>
          <h1 className="mt-4 text-3xl font-semibold leading-tight text-[#111111] sm:text-5xl">
            Rental kamera dan perlengkapan fotografi tanpa ribet.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#555555] sm:text-lg">
            Dirancang untuk fotografer dan penyelenggara event. Pilih barang dan
            tanggal sewa langsung dari katalog, lalu lanjutkan konfirmasi ke
            WhatsApp admin.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <LinkButton href="/katalog" variant="primary">
              Lihat Katalog
            </LinkButton>
            <LinkButton href="/booking" variant="secondary">
              Cek Estimasi Booking
            </LinkButton>
          </div>
        </Container>
      </section>

      <section className="py-14 sm:py-20">
        <Container className="max-w-4xl">
          <div className="grid gap-6 border border-[#E5E5E5] p-6 sm:grid-cols-3 sm:p-8">
            <div className="space-y-2">
              <p className="font-heading text-xs font-semibold uppercase tracking-wider text-[#555555]">
                Promo Hemat
              </p>
              <p className="font-heading text-lg font-semibold text-[#111111]">
                {SITE_CONFIG.promoLabel}
              </p>
              <p className="text-sm leading-relaxed text-[#555555]">
                Berlaku otomatis untuk setiap kelipatan 3 hari sewa.
              </p>
            </div>

            <div className="space-y-2 border-t border-[#E5E5E5] pt-6 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
              <p className="font-heading text-xs font-semibold uppercase tracking-wider text-[#555555]">
                Pengambilan
              </p>
              <p className="font-heading text-lg font-semibold text-[#111111]">
                Ambil di Toko
              </p>
              <p className="text-sm leading-relaxed text-[#555555]">
                Cek unit langsung saat pengambilan di lokasi kami, Jakarta
                Selatan.
              </p>
            </div>

            <div className="space-y-2 border-t border-[#E5E5E5] pt-6 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
              <p className="font-heading text-xs font-semibold uppercase tracking-wider text-[#555555]">
                Proses Cepat
              </p>
              <p className="font-heading text-lg font-semibold text-[#111111]">
                Langsung ke WhatsApp
              </p>
              <p className="text-sm leading-relaxed text-[#555555]">
                Tanpa akun pelanggan. Ringkasan barang dan estimasi harga
                terkirim otomatis.
              </p>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}

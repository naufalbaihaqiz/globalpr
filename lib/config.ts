export const SITE_CONFIG = {
  name: "Fokus Rental Jakarta",
  shortName: "Fokus Rental",
  tagline: "Rental kamera dan perlengkapannya di Jakarta Selatan",
  locationShort: "Jakarta Selatan",
  pickupPolicy: "Bisa ambil di toko atau diantar bila kurir tersedia",
  timeZone: "Asia/Jakarta",
  // Nomor WA dipakai hanya untuk membangun tautan wa.me (tidak ditampilkan di teks web).
  whatsappNumber: process.env.NEXT_PUBLIC_WA_NUMBER || "6285210780702",
  storeAddress:
    "Jl. Mampang Prapatan X No.23f, RT.7/RW.1, Tegal Parang, Kec. Mampang Prapatan, Kota Jakarta Selatan, DKI Jakarta 12760",
  openingHours: "Senin–Minggu, 07.00–22.00 WIB",
  googleMapsUrl: "https://maps.app.goo.gl/JP3L47QNQaxBjJN59?g_st=ac",
} as const;

export function formatNumberId(value: number): string {
  return new Intl.NumberFormat("id-ID").format(Math.round(value));
}

export function formatRupiah(amount: number): string {
  return `Rp${formatNumberId(amount)}`;
}

export const SITE_CONFIG = {
  name: "Fokus Photo Rental",
  shortName: "Fokus Photo",
  tagline: "Rental kamera dan perlengkapannya di Jakarta Selatan",
  locationShort: "Jakarta Selatan",
  pickupPolicy: "Pengambilan hanya di toko",
  promoLabel: "Sewa 3 hari, bayar 2 hari",
  timeZone: "Asia/Jakarta",
  // Placeholder data sesuai PRD bagian 11 — ganti saat data toko tersedia.
  whatsappNumber: process.env.NEXT_PUBLIC_WA_NUMBER || "628xxxxxxxxxx",
  storeAddress: "[PLACEHOLDER: Alamat lengkap toko di Jakarta Selatan]",
  openingHours: "[PLACEHOLDER: Senin–Minggu, 09.00–21.00 WIB]",
} as const;

export function formatNumberId(value: number): string {
  return new Intl.NumberFormat("id-ID").format(Math.round(value));
}

export function formatRupiah(amount: number): string {
  return `Rp${formatNumberId(amount)}`;
}

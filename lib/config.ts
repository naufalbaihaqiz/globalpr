export const SITE_CONFIG = {
  name: "Fokus Rental Jakarta",
  shortName: "Fokus Rental",
  tagline: "Rental kamera dan perlengkapannya di Jakarta Selatan",
  locationShort: "Jakarta Selatan",
  pickupPolicy: "Pengambilan hanya di toko",
  timeZone: "Asia/Jakarta",
  // Nomor WA dipakai hanya untuk membangun tautan wa.me (tidak ditampilkan di teks web).
  whatsappNumber: process.env.NEXT_PUBLIC_WA_NUMBER || "628xxxxxxxxxx",
  // Placeholder data sesuai PRD bagian 11 — ganti saat data toko tersedia.
  storeAddress: "[PLACEHOLDER: Alamat lengkap toko di Jakarta Selatan]",
  openingHours: "[PLACEHOLDER: Senin–Minggu, 09.00–21.00 WIB]",
} as const;

export function formatNumberId(value: number): string {
  return new Intl.NumberFormat("id-ID").format(Math.round(value));
}

export function formatRupiah(amount: number): string {
  return `Rp${formatNumberId(amount)}`;
}

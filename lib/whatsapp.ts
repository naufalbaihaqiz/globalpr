import { formatRupiah, SITE_CONFIG } from "@/lib/config";
import { calculatePriceEstimate } from "@/lib/pricing";
import type { PricingItem } from "@/lib/types";

export interface WhatsAppBookingPayload {
  fullName: string;
  items: ReadonlyArray<PricingItem>;
  startDateLabel: string;
  pickupTime: string;
  endDateLabel: string;
  returnTime: string;
  purpose: string;
  totalDays: number;
}

export function buildWhatsAppMessage(payload: WhatsAppBookingPayload): string {
  const estimate = calculatePriceEstimate(payload.items, payload.totalDays);
  const itemLines = payload.items.map(
    (item) =>
      `• ${item.name} ×${item.quantity} (${formatRupiah(item.price_per_day)}/hari)`,
  );

  return [
    `Halo Admin *${SITE_CONFIG.name}*, saya ingin menanyakan ketersediaan alat dengan detail berikut:`,
    "",
    "*FORM SEWA*",
    "────────────────────",
    `*Nama Lengkap :* ${payload.fullName.trim()}`,
    "*Unit yang disewa :*",
    ...itemLines,
    "",
    `*Tanggal Pengambilan :* ${payload.startDateLabel}`,
    `*Jam Pengambilan :* ${payload.pickupTime} WIB`,
    "",
    `*Tanggal Pengembalian :* ${payload.endDateLabel}`,
    `*Jam Pengembalian :* ${payload.returnTime} WIB`,
    "",
    `*Keperluan Sewa untuk :* ${payload.purpose.trim()}`,
    "────────────────────",
    `*Durasi Sewa :* ${estimate.totalDays} hari`,
    `*Estimasi Total :* *${formatRupiah(estimate.estimatedTotal)}* _(tarif normal)_`,
    "",
    "Mohon info ketersediaan unit dan konfirmasi promo ya Admin. Terima kasih!",
  ].join("\n");
}

export function buildWhatsAppUrl(
  message: string,
  phoneNumber: string = SITE_CONFIG.whatsappNumber,
): string {
  const sanitizedPhone = phoneNumber.replace(/\D/g, "");
  return `https://wa.me/${sanitizedPhone}?text=${encodeURIComponent(message)}`;
}

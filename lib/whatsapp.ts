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
      `- ${item.name} x${item.quantity} (${formatRupiah(item.price_per_day)}/hari)`,
  );

  return [
    "*FORM SEWA*",
    "",
    `Nama Lengkap : ${payload.fullName.trim()}`,
    "Unit yang disewa :",
    ...itemLines,
    "",
    `Tanggal Pengambilan : ${payload.startDateLabel}`,
    `Jam pengambilan : ${payload.pickupTime} WIB`,
    "",
    `Tanggal Pengembalian : ${payload.endDateLabel}`,
    `Jam pengembalian : ${payload.returnTime} WIB`,
    "",
    `Keperluan sewa untuk : ${payload.purpose.trim()}`,
    "",
    `Estimasi Total : ${formatRupiah(estimate.estimatedTotal)} (${estimate.totalDays} hari)`,
  ].join("\n");
}

export function buildWhatsAppUrl(
  message: string,
  phoneNumber: string = SITE_CONFIG.whatsappNumber,
): string {
  const sanitizedPhone = phoneNumber.replace(/\D/g, "");
  return `https://wa.me/${sanitizedPhone}?text=${encodeURIComponent(message)}`;
}

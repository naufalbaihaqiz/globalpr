import { formatRupiah, SITE_CONFIG } from "@/lib/config";
import { calculatePriceEstimate } from "@/lib/pricing";
import type { PricingItem } from "@/lib/types";

export interface WhatsAppBookingPayload {
  items: ReadonlyArray<PricingItem>;
  startDateLabel: string;
  endDateLabel: string;
  totalDays: number;
}

export function buildWhatsAppMessage(payload: WhatsAppBookingPayload): string {
  const estimate = calculatePriceEstimate(payload.items, payload.totalDays);
  const itemLines = payload.items.map(
    (item) =>
      `- ${item.name} x${item.quantity} (${formatRupiah(item.price_per_day)}/hari per unit)`,
  );

  return [
    "Halo admin, saya mau sewa:",
    ...itemLines,
    "",
    `Tanggal: ${payload.startDateLabel} - ${payload.endDateLabel} (${estimate.totalDays} hari, bayar ${estimate.billableDays} hari)`,
    `Estimasi total: ${formatRupiah(estimate.estimatedTotal)}`,
  ].join("\n");
}

export function buildWhatsAppUrl(
  message: string,
  phoneNumber: string = SITE_CONFIG.whatsappNumber,
): string {
  const sanitizedPhone = phoneNumber.replace(/\D/g, "");
  return `https://wa.me/${sanitizedPhone}?text=${encodeURIComponent(message)}`;
}

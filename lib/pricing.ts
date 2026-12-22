import { SITE_CONFIG } from "@/lib/config";
import type { PriceEstimate } from "@/lib/types";

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;

function parseIsoDateToUtcMs(isoDate: string): number | null {
  const match = ISO_DATE_PATTERN.exec(isoDate);
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const timestamp = Date.UTC(year, month - 1, day);
  const parsed = new Date(timestamp);

  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return null;
  }

  return timestamp;
}

/**
 * Mengembalikan tanggal hari ini (YYYY-MM-DD) pada zona waktu Asia/Jakarta.
 */
export function getTodayJakartaIso(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: SITE_CONFIG.timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/**
 * Menghitung jumlah hari sewa secara inklusif (contoh: 5-7 Jan = 3 hari, tanggal sama = 1 hari).
 */
export function calculateInclusiveDays(
  startDate: string,
  endDate: string,
): number {
  const startMs = parseIsoDateToUtcMs(startDate);
  const endMs = parseIsoDateToUtcMs(endDate);

  if (startMs === null || endMs === null || endMs < startMs) {
    return 0;
  }

  return Math.floor((endMs - startMs) / MS_PER_DAY) + 1;
}

/**
 * Memvalidasi rentang tanggal sesuai aturan PRD bagian 4.
 * Mengembalikan pesan error berbahasa Indonesia atau null jika valid.
 */
export function validateBookingDates(
  startDate: string,
  endDate: string,
  todayJakartaIso: string = getTodayJakartaIso(),
): string | null {
  const startMs = parseIsoDateToUtcMs(startDate);
  const endMs = parseIsoDateToUtcMs(endDate);
  const todayMs = parseIsoDateToUtcMs(todayJakartaIso);

  if (startMs === null || endMs === null || todayMs === null) {
    return "Tanggal sewa tidak valid.";
  }

  if (startMs < todayMs) {
    return "Tanggal mulai tidak boleh sebelum hari ini.";
  }

  if (endMs < startMs) {
    return "Tanggal selesai tidak boleh sebelum tanggal mulai.";
  }

  return null;
}

/**
 * Menyesuaikan jumlah unit yang dipilih agar tidak melebihi stok yang tersedia.
 * Mengembalikan 0 jika stok habis atau jumlah <= 0.
 */
export function clampQuantityToStock(quantity: number, stock: number): number {
  const safeStock = Math.max(0, Math.floor(stock));
  const safeQuantity = Math.max(0, Math.floor(quantity));

  if (safeStock === 0 || safeQuantity === 0) {
    return 0;
  }

  return Math.min(safeQuantity, safeStock);
}

/**
 * Promo setiap 3 hari cukup bayar 2 hari:
 * hari_bayar = jumlah_hari - floor(jumlah_hari / 3)
 */
export function calculateBillableDays(totalDays: number): number {
  if (!Number.isInteger(totalDays) || totalDays < 1) {
    return 0;
  }

  return totalDays - Math.floor(totalDays / 3);
}

/**
 * Menghitung estimasi total harga sewa dalam Rupiah:
 * estimasi = total (harga per hari x jumlah unit) x hari_bayar
 */
export function calculatePriceEstimate(
  items: ReadonlyArray<{ price_per_day: number; quantity: number }>,
  totalDays: number,
): PriceEstimate {
  const billableDays = calculateBillableDays(totalDays);
  const dailyTotal = items.reduce((sum, item) => {
    const unitPrice = Math.max(0, Math.round(item.price_per_day));
    const quantity = Math.max(0, Math.floor(item.quantity));
    return sum + unitPrice * quantity;
  }, 0);

  return {
    totalDays: billableDays > 0 ? totalDays : 0,
    billableDays,
    dailyTotal,
    estimatedTotal: dailyTotal * billableDays,
  };
}

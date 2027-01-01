import { SITE_CONFIG } from "@/lib/config";
import type { PriceEstimate } from "@/lib/types";

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_24H_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;
const MS_PER_DAY = 86_400_000;

export const MAX_RENTAL_DAYS = 6;
export const MIN_OPERATING_MINUTES = 7 * 60; // 07:00 WIB
export const MAX_OPERATING_MINUTES = 22 * 60; // 22:00 WIB
export const DEFAULT_PICKUP_TIME = "09:00";
export const DEFAULT_RETURN_TIME = "18:00";

/** Daftar slot jam operasional toko dari 07:00 sampai 22:00 WIB (interval 30 menit). */
export const OPERATING_TIME_SLOTS: readonly string[] = (() => {
  const slots: string[] = [];
  for (
    let minutes = MIN_OPERATING_MINUTES;
    minutes <= MAX_OPERATING_MINUTES;
    minutes += 30
  ) {
    const hour = String(Math.floor(minutes / 60)).padStart(2, "0");
    const minute = String(minutes % 60).padStart(2, "0");
    slots.push(`${hour}:${minute}`);
  }
  return slots;
})();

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

function parseTimeToMinutes(time: string): number | null {
  const match = TIME_24H_PATTERN.exec(time.trim());
  if (!match) {
    return null;
  }
  return Number(match[1]) * 60 + Number(match[2]);
}

/**
 * Menambahkan sejumlah hari pada tanggal ISO YYYY-MM-DD (mengembalikan "" jika tidak valid).
 */
export function addDaysToIsoDate(isoDate: string, deltaDays: number): string {
  const baseMs = parseIsoDateToUtcMs(isoDate);
  if (baseMs === null || !Number.isInteger(deltaDays)) {
    return "";
  }
  const shifted = new Date(baseMs + deltaDays * MS_PER_DAY);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const d = String(shifted.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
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
 * Memvalidasi rentang tanggal sesuai aturan PRD bagian 4 (termasuk batas maks. 6 hari).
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
    return "Tanggal pengambilan tidak boleh sebelum hari ini.";
  }

  if (endMs < startMs) {
    return "Tanggal pengembalian tidak boleh sebelum tanggal pengambilan.";
  }

  const totalDays = Math.floor((endMs - startMs) / MS_PER_DAY) + 1;
  if (totalDays > MAX_RENTAL_DAYS) {
    return `Maksimal durasi sewa adalah ${MAX_RENTAL_DAYS} hari.`;
  }

  return null;
}

/**
 * Memvalidasi jam pengambilan & jam pengembalian dalam rentang operasional 07:00–22:00 WIB.
 */
export function validateBookingTimes(
  startDate: string,
  endDate: string,
  pickupTime: string,
  returnTime: string,
): string | null {
  const pickupMinutes = parseTimeToMinutes(pickupTime);
  const returnMinutes = parseTimeToMinutes(returnTime);

  if (pickupMinutes === null || returnMinutes === null) {
    return "Pilih jam pengambilan dan jam pengembalian terlebih dahulu.";
  }

  if (
    pickupMinutes < MIN_OPERATING_MINUTES ||
    pickupMinutes > MAX_OPERATING_MINUTES ||
    returnMinutes < MIN_OPERATING_MINUTES ||
    returnMinutes > MAX_OPERATING_MINUTES
  ) {
    return "Jam pengambilan dan pengembalian hanya tersedia pukul 07:00 – 22:00 WIB.";
  }

  if (startDate && endDate && startDate === endDate && returnMinutes <= pickupMinutes) {
    return "Untuk sewa di hari yang sama, jam pengembalian harus setelah jam pengambilan.";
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
 * Menghitung estimasi total harga sewa normal dalam Rupiah:
 * estimasi = total (harga per hari x jumlah unit) x jumlah_hari
 * (Penerapan promo dikonfirmasi langsung oleh admin di WhatsApp.)
 */
export function calculatePriceEstimate(
  items: ReadonlyArray<{ price_per_day: number; quantity: number }>,
  totalDays: number,
): PriceEstimate {
  const validDays =
    Number.isInteger(totalDays) && totalDays >= 1 ? totalDays : 0;
  const dailyTotal = items.reduce((sum, item) => {
    const unitPrice = Math.max(0, Math.round(item.price_per_day));
    const quantity = Math.max(0, Math.floor(item.quantity));
    return sum + unitPrice * quantity;
  }, 0);

  return {
    totalDays: validDays,
    dailyTotal,
    estimatedTotal: dailyTotal * validDays,
  };
}

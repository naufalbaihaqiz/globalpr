import {
  DEFAULT_PICKUP_TIME,
  DEFAULT_RETURN_TIME,
  OPERATING_TIME_SLOTS,
  clampQuantityToStock,
} from "@/lib/pricing";
import type { Item } from "@/lib/types";

export const BOOKING_STORAGE_KEY = "fokus_photo_rental_booking_v1";

export interface StoredBookingState {
  quantities: Record<string, number>;
  startDate: string;
  endDate: string;
  fullName: string;
  pickupTime: string;
  returnTime: string;
  purpose: string;
}

export interface ReconcileResult {
  nextQuantities: Record<string, number>;
  adjustments: string[];
  changed: boolean;
}

function sanitizeStoredTime(value: unknown, fallback: string): string {
  if (typeof value === "string" && OPERATING_TIME_SLOTS.includes(value)) {
    return value;
  }
  return fallback;
}

export function parseStoredBooking(raw: string | null): StoredBookingState {
  const empty: StoredBookingState = {
    quantities: {},
    startDate: "",
    endDate: "",
    fullName: "",
    pickupTime: DEFAULT_PICKUP_TIME,
    returnTime: DEFAULT_RETURN_TIME,
    purpose: "",
  };

  if (!raw) {
    return empty;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return empty;
    }

    const record = parsed as Record<string, unknown>;
    const rawQuantities = record.quantities;
    const quantities: Record<string, number> = {};

    if (rawQuantities && typeof rawQuantities === "object") {
      for (const [id, value] of Object.entries(
        rawQuantities as Record<string, unknown>,
      )) {
        if (typeof value === "number" && Number.isFinite(value) && value >= 1) {
          quantities[id] = Math.floor(value);
        }
      }
    }

    return {
      quantities,
      startDate:
        typeof record.startDate === "string" ? record.startDate : "",
      endDate: typeof record.endDate === "string" ? record.endDate : "",
      fullName: typeof record.fullName === "string" ? record.fullName : "",
      pickupTime: sanitizeStoredTime(record.pickupTime, DEFAULT_PICKUP_TIME),
      returnTime: sanitizeStoredTime(record.returnTime, DEFAULT_RETURN_TIME),
      purpose: typeof record.purpose === "string" ? record.purpose : "",
    };
  } catch {
    return empty;
  }
}

/**
 * Menyesuaikan pilihan barang tersimpan dengan daftar barang aktif & stok terbaru:
 * - Barang yang tidak lagi tersedia atau stoknya 0 dihapus dari pilihan.
 * - Jika stok berkurang di bawah jumlah terpilih, jumlah disesuaikan ke stok terbaru.
 */
export function reconcileQuantitiesWithItems(
  quantities: Readonly<Record<string, number>>,
  items: ReadonlyArray<Pick<Item, "id" | "name" | "stock" | "is_active">>,
): ReconcileResult {
  const itemMap = new Map(items.map((item) => [item.id, item]));
  const nextQuantities: Record<string, number> = {};
  const adjustments: string[] = [];
  let changed = false;

  for (const [itemId, selectedQty] of Object.entries(quantities)) {
    const item = itemMap.get(itemId);

    if (!item || !item.is_active) {
      changed = true;
      adjustments.push(
        "Sebagian barang yang sebelumnya dipilih sudah tidak tersedia dan dihapus dari daftar.",
      );
      continue;
    }

    const clamped = clampQuantityToStock(selectedQty, item.stock);
    if (clamped === 0) {
      changed = true;
      adjustments.push(
        `${item.name} sedang stok habis sehingga dihapus dari daftar pilihan.`,
      );
      continue;
    }

    if (clamped !== selectedQty) {
      changed = true;
      adjustments.push(
        `Jumlah ${item.name} disesuaikan menjadi ${clamped} unit mengikuti stok terbaru.`,
      );
    }

    nextQuantities[itemId] = clamped;
  }

  return { nextQuantities, adjustments, changed };
}

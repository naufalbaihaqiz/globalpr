import { describe, expect, it } from "vitest";
import {
  parseStoredBooking,
  reconcileQuantitiesWithItems,
} from "@/lib/booking-storage";

describe("parseStoredBooking", () => {
  it("mengembalikan state kosong dengan jam default untuk data rusak atau kosong", () => {
    expect(parseStoredBooking(null)).toEqual({
      quantities: {},
      startDate: "",
      endDate: "",
      fullName: "",
      pickupTime: "09:00",
      returnTime: "18:00",
      purpose: "",
    });
    expect(parseStoredBooking("{invalid json")).toEqual({
      quantities: {},
      startDate: "",
      endDate: "",
      fullName: "",
      pickupTime: "09:00",
      returnTime: "18:00",
      purpose: "",
    });
  });

  it("mem-parse pilihan valid, field form sewa, dan sanitasi jam di luar operasional", () => {
    const parsed = parseStoredBooking(
      JSON.stringify({
        quantities: { a: 2, b: 0, c: -1, d: 3.8 },
        startDate: "2026-01-05",
        endDate: "2026-01-07",
        fullName: "Bima Pratama",
        pickupTime: "08:30",
        returnTime: "23:30", // di luar jam 07:00-22:00 -> fallback ke 18:00
        purpose: "Konten YouTube",
      }),
    );

    expect(parsed).toEqual({
      quantities: { a: 2, d: 3 },
      startDate: "2026-01-05",
      endDate: "2026-01-07",
      fullName: "Bima Pratama",
      pickupTime: "08:30",
      returnTime: "18:00",
      purpose: "Konten YouTube",
    });
  });
});

describe("reconcileQuantitiesWithItems", () => {
  it("menyesuaikan jumlah saat stok berkurang dan menghapus item berstok 0 atau nonaktif", () => {
    const result = reconcileQuantitiesWithItems(
      {
        "item-1": 4,
        "item-2": 2,
        "item-3": 1,
        "item-4": 1,
      },
      [
        { id: "item-1", name: "Sony A7 IV", stock: 2, is_active: true },
        { id: "item-2", name: "Amaran 200x", stock: 0, is_active: true },
        { id: "item-3", name: "Tripod Lama", stock: 3, is_active: false },
        { id: "item-4", name: "DJI Mic 2", stock: 4, is_active: true },
      ],
    );

    expect(result.changed).toBe(true);
    expect(result.nextQuantities).toEqual({
      "item-1": 2,
      "item-4": 1,
    });
    expect(result.adjustments).toHaveLength(3);
  });
});

import { describe, expect, it } from "vitest";
import {
  calculateBillableDays,
  calculateInclusiveDays,
  calculatePriceEstimate,
  clampQuantityToStock,
  validateBookingDates,
} from "@/lib/pricing";

describe("calculateBillableDays", () => {
  it.each([
    [1, 1],
    [2, 2],
    [3, 2],
    [4, 3],
    [5, 4],
    [6, 4],
    [7, 5],
    [9, 6],
  ])("menghitung %i hari sewa menjadi %i hari bayar", (days, expected) => {
    expect(calculateBillableDays(days)).toBe(expected);
  });

  it("mengembalikan 0 untuk input tidak valid", () => {
    expect(calculateBillableDays(0)).toBe(0);
    expect(calculateBillableDays(-2)).toBe(0);
    expect(calculateBillableDays(1.5)).toBe(0);
  });
});

describe("calculateInclusiveDays", () => {
  it("menghitung tanggal inklusif (5-7 Jan = 3 hari)", () => {
    expect(calculateInclusiveDays("2026-01-05", "2026-01-07")).toBe(3);
  });

  it("menghitung tanggal yang sama sebagai 1 hari", () => {
    expect(calculateInclusiveDays("2026-01-05", "2026-01-05")).toBe(1);
  });

  it("mengembalikan 0 jika tanggal selesai sebelum tanggal mulai", () => {
    expect(calculateInclusiveDays("2026-01-07", "2026-01-05")).toBe(0);
  });
});

describe("validateBookingDates", () => {
  it("menerima tanggal mulai hari ini atau setelahnya", () => {
    expect(
      validateBookingDates("2026-01-05", "2026-01-07", "2026-01-05"),
    ).toBeNull();
  });

  it("menolak tanggal mulai sebelum hari ini", () => {
    expect(
      validateBookingDates("2026-01-04", "2026-01-07", "2026-01-05"),
    ).toBe("Tanggal mulai tidak boleh sebelum hari ini.");
  });

  it("menolak tanggal selesai sebelum tanggal mulai", () => {
    expect(
      validateBookingDates("2026-01-07", "2026-01-06", "2026-01-05"),
    ).toBe("Tanggal selesai tidak boleh sebelum tanggal mulai.");
  });
});

describe("clampQuantityToStock", () => {
  it("mempertahankan jumlah jika masih dalam batas stok", () => {
    expect(clampQuantityToStock(2, 5)).toBe(2);
    expect(clampQuantityToStock(3, 3)).toBe(3);
  });

  it("menyesuaikan jumlah jika melebihi stok yang tersedia", () => {
    expect(clampQuantityToStock(4, 2)).toBe(2);
  });

  it("mengembalikan 0 jika stok habis atau jumlah tidak valid", () => {
    expect(clampQuantityToStock(2, 0)).toBe(0);
    expect(clampQuantityToStock(0, 3)).toBe(0);
    expect(clampQuantityToStock(-1, 3)).toBe(0);
  });
});

describe("calculatePriceEstimate", () => {
  it("menghitung estimasi total (harga x jumlah unit) x hari bayar", () => {
    const result = calculatePriceEstimate(
      [
        { price_per_day: 250_000, quantity: 2 },
        { price_per_day: 100_000, quantity: 1 },
      ],
      3,
    );

    expect(result).toEqual({
      totalDays: 3,
      billableDays: 2,
      dailyTotal: 600_000,
      estimatedTotal: 1_200_000,
    });
  });
});

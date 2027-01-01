import { describe, expect, it } from "vitest";
import {
  MAX_RENTAL_DAYS,
  OPERATING_TIME_SLOTS,
  addDaysToIsoDate,
  calculateInclusiveDays,
  calculatePriceEstimate,
  clampQuantityToStock,
  validateBookingDates,
  validateBookingTimes,
} from "@/lib/pricing";

describe("calculateInclusiveDays & addDaysToIsoDate", () => {
  it("menghitung tanggal inklusif (5-7 Jan = 3 hari)", () => {
    expect(calculateInclusiveDays("2026-01-05", "2026-01-07")).toBe(3);
  });

  it("menghitung tanggal yang sama sebagai 1 hari", () => {
    expect(calculateInclusiveDays("2026-01-05", "2026-01-05")).toBe(1);
  });

  it("mengembalikan 0 jika tanggal selesai sebelum tanggal mulai", () => {
    expect(calculateInclusiveDays("2026-01-07", "2026-01-05")).toBe(0);
  });

  it("menambahkan hari dengan akurat melewati batas bulan", () => {
    expect(addDaysToIsoDate("2026-01-29", 5)).toBe("2026-02-03");
  });
});

describe("validateBookingDates", () => {
  it("menerima durasi sewa 1 sampai 6 hari mulai hari ini atau setelahnya", () => {
    expect(
      validateBookingDates("2026-01-05", "2026-01-07", "2026-01-05"),
    ).toBeNull();
    // 5..10 Jan = 6 hari (tepat di batas maks)
    expect(
      validateBookingDates("2026-01-05", "2026-01-10", "2026-01-05"),
    ).toBeNull();
  });

  it("menolak tanggal mulai sebelum hari ini", () => {
    expect(
      validateBookingDates("2026-01-04", "2026-01-07", "2026-01-05"),
    ).toBe("Tanggal pengambilan tidak boleh sebelum hari ini.");
  });

  it("menolak tanggal selesai sebelum tanggal mulai", () => {
    expect(
      validateBookingDates("2026-01-07", "2026-01-06", "2026-01-05"),
    ).toBe("Tanggal pengembalian tidak boleh sebelum tanggal pengambilan.");
  });

  it("menolak durasi sewa melebihi batas maksimal 6 hari", () => {
    // 5..11 Jan = 7 hari
    expect(
      validateBookingDates("2026-01-05", "2026-01-11", "2026-01-05"),
    ).toBe(`Maksimal durasi sewa adalah ${MAX_RENTAL_DAYS} hari.`);
  });
});

describe("validateBookingTimes & OPERATING_TIME_SLOTS", () => {
  it("menyediakan slot operasional tepat dari 07:00 sampai 22:00", () => {
    expect(OPERATING_TIME_SLOTS[0]).toBe("07:00");
    expect(OPERATING_TIME_SLOTS[OPERATING_TIME_SLOTS.length - 1]).toBe("22:00");
    expect(OPERATING_TIME_SLOTS).toHaveLength(31);
  });

  it("menerima jam valid di rentang 07:00-22:00", () => {
    expect(
      validateBookingTimes("2026-01-05", "2026-01-07", "07:00", "22:00"),
    ).toBeNull();
    expect(
      validateBookingTimes("2026-01-05", "2026-01-05", "09:00", "18:00"),
    ).toBeNull();
  });

  it("menolak jam di luar operasional 07:00-22:00", () => {
    expect(
      validateBookingTimes("2026-01-05", "2026-01-07", "06:30", "18:00"),
    ).toContain("07:00 – 22:00");
    expect(
      validateBookingTimes("2026-01-05", "2026-01-07", "09:00", "22:30"),
    ).toContain("07:00 – 22:00");
  });

  it("menolak jam pengembalian <= jam pengambilan pada tanggal yang sama", () => {
    expect(
      validateBookingTimes("2026-01-05", "2026-01-05", "14:00", "14:00"),
    ).toContain("jam pengembalian harus setelah jam pengambilan");
    expect(
      validateBookingTimes("2026-01-05", "2026-01-05", "16:00", "10:00"),
    ).toContain("jam pengembalian harus setelah jam pengambilan");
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
  it("menghitung estimasi total normal (harga x jumlah unit) x jumlah hari", () => {
    const result = calculatePriceEstimate(
      [
        { price_per_day: 250_000, quantity: 2 },
        { price_per_day: 100_000, quantity: 1 },
      ],
      3,
    );

    expect(result).toEqual({
      totalDays: 3,
      dailyTotal: 600_000,
      estimatedTotal: 1_800_000,
    });
  });

  it("mengembalikan estimasi 0 jika jumlah hari tidak valid", () => {
    expect(
      calculatePriceEstimate([{ price_per_day: 250_000, quantity: 1 }], 0),
    ).toEqual({
      totalDays: 0,
      dailyTotal: 250_000,
      estimatedTotal: 0,
    });
    expect(
      calculatePriceEstimate([{ price_per_day: 250_000, quantity: 1 }], -1),
    ).toEqual({
      totalDays: 0,
      dailyTotal: 250_000,
      estimatedTotal: 0,
    });
    expect(
      calculatePriceEstimate([{ price_per_day: 250_000, quantity: 1 }], 1.5),
    ).toEqual({
      totalDays: 0,
      dailyTotal: 250_000,
      estimatedTotal: 0,
    });
  });
});

import { describe, expect, it } from "vitest";
import { buildWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

describe("buildWhatsAppMessage", () => {
  it("membuat format pesan WhatsApp dengan jumlah unit sesuai PRD bagian 6", () => {
    const message = buildWhatsAppMessage({
      items: [
        { name: "Sony A7 IV", price_per_day: 300_000, quantity: 2 },
        { name: "Lensa 24-70mm f/2.8", price_per_day: 150_000, quantity: 1 },
      ],
      startDateLabel: "5 Jan 2026",
      endDateLabel: "7 Jan 2026",
      totalDays: 3,
    });

    expect(message).toBe(
      [
        "Halo admin, saya mau sewa:",
        "- Sony A7 IV x2 (Rp300.000/hari per unit)",
        "- Lensa 24-70mm f/2.8 x1 (Rp150.000/hari per unit)",
        "",
        "Tanggal: 5 Jan 2026 - 7 Jan 2026 (3 hari, bayar 2 hari)",
        "Estimasi total: Rp1.500.000",
      ].join("\n"),
    );
  });
});

describe("buildWhatsAppUrl", () => {
  it("membersihkan nomor dan melakukan URL-encode pada pesan", () => {
    const url = buildWhatsAppUrl("Halo admin", "+62 812-3456-7890");
    expect(url).toBe("https://wa.me/6281234567890?text=Halo%20admin");
  });
});

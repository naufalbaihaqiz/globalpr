import { describe, expect, it } from "vitest";
import { buildWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

describe("buildWhatsAppMessage", () => {
  it("membuat format pesan *FORM SEWA* sesuai template klien dengan estimasi normal", () => {
    const message = buildWhatsAppMessage({
      fullName: "Naufal Baihaqi",
      items: [
        { name: "Sony A7 IV", price_per_day: 300_000, quantity: 2 },
        { name: "Lensa 24-70mm f/2.8", price_per_day: 150_000, quantity: 1 },
      ],
      startDateLabel: "5 Jan 2026",
      pickupTime: "09:00",
      endDateLabel: "7 Jan 2026",
      returnTime: "18:00",
      purpose: "Liputan wedding di Jakarta Selatan",
      totalDays: 3,
    });

    expect(message).toBe(
      [
        "*FORM SEWA*",
        "",
        "Nama Lengkap : Naufal Baihaqi",
        "Unit yang disewa :",
        "- Sony A7 IV x2 (Rp300.000/hari)",
        "- Lensa 24-70mm f/2.8 x1 (Rp150.000/hari)",
        "",
        "Tanggal Pengambilan : 5 Jan 2026",
        "Jam pengambilan : 09:00 WIB",
        "",
        "Tanggal Pengembalian : 7 Jan 2026",
        "Jam pengembalian : 18:00 WIB",
        "",
        "Keperluan sewa untuk : Liputan wedding di Jakarta Selatan",
        "",
        "Estimasi Total : Rp2.250.000 (3 hari)",
      ].join("\n"),
    );
  });
});

describe("buildWhatsAppUrl", () => {
  it("membersihkan nomor dan melakukan URL-encode pada pesan", () => {
    const url = buildWhatsAppUrl("Halo admin", "+62 852-1078-0702");
    expect(url).toBe("https://wa.me/6285210780702?text=Halo%20admin");
  });
});

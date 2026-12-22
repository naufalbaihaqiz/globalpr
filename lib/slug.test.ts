import { describe, expect, it } from "vitest";
import { isValidSlug, toSlug } from "@/lib/slug";

describe("toSlug", () => {
  it("mengubah nama kategori menjadi slug rapi", () => {
    expect(toSlug("Audio & Aksesori")).toBe("audio-aksesori");
    expect(toSlug("  Lensa   Prime 50mm! ")).toBe("lensa-prime-50mm");
  });

  it("memvalidasi format slug sesuai constraint database", () => {
    expect(isValidSlug("kamera")).toBe(true);
    expect(isValidSlug("audio-aksesori")).toBe(true);
    expect(isValidSlug("Kamera")).toBe(false);
    expect(isValidSlug("-kamera")).toBe(false);
    expect(isValidSlug("")).toBe(false);
  });
});

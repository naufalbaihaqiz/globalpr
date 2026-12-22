import { describe, expect, it } from "vitest";
import { getItemImagePublicUrl } from "@/lib/supabase/storage";

describe("getItemImagePublicUrl", () => {
  it("menyusun URL publik bucket item-images dengan benar", () => {
    expect(
      getItemImagePublicUrl(
        "cameras/sony a7 iv.jpg",
        "https://demo.supabase.co/",
      ),
    ).toBe(
      "https://demo.supabase.co/storage/v1/object/public/item-images/cameras/sony%20a7%20iv.jpg",
    );
  });

  it("mengembalikan null jika imagePath atau supabaseUrl kosong", () => {
    expect(getItemImagePublicUrl(null, "https://demo.supabase.co")).toBeNull();
    expect(getItemImagePublicUrl("  ", "https://demo.supabase.co")).toBeNull();
    expect(getItemImagePublicUrl("a7iv.jpg", "")).toBeNull();
  });

  it("mengembalikan langsung jika path sudah berupa URL lengkap", () => {
    expect(
      getItemImagePublicUrl("https://cdn.example.com/a7iv.jpg", ""),
    ).toBe("https://cdn.example.com/a7iv.jpg");
  });
});

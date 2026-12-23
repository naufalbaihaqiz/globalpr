import { createClient } from "@supabase/supabase-js";
import { connection } from "next/server";
import { SAMPLE_CATEGORIES, SAMPLE_ITEMS } from "@/lib/sample-data";
import {
  getSupabasePublicEnv,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import type { Database } from "@/lib/supabase/database.types";
import type { Category, Item } from "@/lib/types";

export interface PublicCatalogResult {
  categories: Category[];
  items: Item[];
  isPreviewData: boolean;
  error: string | null;
}

export function createSupabasePublicClient() {
  const { url, publishableKey } = getSupabasePublicEnv();
  return createClient<Database>(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function getPublicCatalogData(): Promise<PublicCatalogResult> {
  await connection();

  if (!isSupabaseConfigured()) {
    return {
      categories: [...SAMPLE_CATEGORIES],
      items: [...SAMPLE_ITEMS],
      isPreviewData: true,
      error: null,
    };
  }

  try {
    const supabase = createSupabasePublicClient();

    const [categoriesResponse, itemsResponse] = await Promise.all([
      supabase.from("categories").select("id, name, slug").order("name", {
        ascending: true,
      }),
      supabase
        .from("items")
        .select(
          "id, category_id, name, description, price_per_day, stock, image_path, is_active, is_featured, created_at",
        )
        .eq("is_active", true)
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false }),
    ]);

    if (categoriesResponse.error || itemsResponse.error) {
      console.error("Supabase catalog query error:", {
        categoriesError: categoriesResponse.error?.message ?? null,
        itemsError: itemsResponse.error?.message ?? null,
      });

      return {
        categories: [],
        items: [],
        isPreviewData: false,
        error:
          "Gagal memuat data katalog dari database. Coba muat ulang halaman.",
      };
    }

    return {
      categories: categoriesResponse.data ?? [],
      items: itemsResponse.data ?? [],
      isPreviewData: false,
      error: null,
    };
  } catch (err) {
    console.error(
      "Supabase catalog connection error:",
      err instanceof Error ? err.message : err,
    );

    return {
      categories: [],
      items: [],
      isPreviewData: false,
      error: "Gagal memuat data katalog dari database. Coba muat ulang halaman.",
    };
  }
}

export async function getFeaturedCatalogData(): Promise<PublicCatalogResult> {
  const catalog = await getPublicCatalogData();
  const featured = catalog.items.filter((item) => item.is_featured);

  return {
    ...catalog,
    items: featured.length > 0 ? featured.slice(0, 6) : catalog.items.slice(0, 4),
  };
}

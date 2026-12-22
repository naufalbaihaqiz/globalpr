"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isValidSlug, toSlug } from "@/lib/slug";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ITEM_IMAGES_BUCKET } from "@/lib/supabase/storage";

export interface ActionFeedback {
  error: string | null;
  success: string | null;
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function revalidateAllCatalogPaths() {
  revalidatePath("/");
  revalidatePath("/katalog");
  revalidatePath("/booking");
  revalidatePath("/admin");
}

async function requireAdminSupabase() {
  if (!isSupabaseConfigured()) {
    return {
      supabase: null,
      error: "Konfigurasi Supabase belum diatur di environment variable.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      supabase: null,
      error: "Sesi admin tidak valid. Silakan login kembali.",
    };
  }

  const { data: adminRecord, error: adminError } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !adminRecord) {
    return {
      supabase: null,
      error: "Akses ditolak. Akun ini tidak terdaftar sebagai admin.",
    };
  }

  return { supabase, error: null };
}

export async function loginAdminAction(
  _prevState: ActionFeedback,
  formData: FormData,
): Promise<ActionFeedback> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        "Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY terlebih dahulu.",
      success: null,
    };
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return {
      error: "Email dan password wajib diisi.",
      success: null,
    };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return {
      error: "Email atau password salah.",
      success: null,
    };
  }

  const { data: adminRecord, error: adminError } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (adminError || !adminRecord) {
    await supabase.auth.signOut();
    return {
      error: "Akun ini tidak memiliki akses admin.",
      success: null,
    };
  }

  redirect("/admin");
}

export async function logoutAdminAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }

  redirect("/admin/login");
}

export async function saveCategoryAction(
  _prevState: ActionFeedback,
  formData: FormData,
): Promise<ActionFeedback> {
  const { supabase, error: authError } = await requireAdminSupabase();
  if (!supabase || authError) {
    return { error: authError ?? "Akses ditolak.", success: null };
  }

  const id = String(formData.get("id") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const rawSlug = String(formData.get("slug") ?? "").trim();
  const slug = toSlug(rawSlug || name);

  if (!name) {
    return { error: "Nama kategori wajib diisi.", success: null };
  }

  if (!isValidSlug(slug)) {
    return {
      error:
        "Slug kategori tidak valid. Gunakan huruf kecil, angka, dan tanda hubung.",
      success: null,
    };
  }

  if (id) {
    const { error } = await supabase
      .from("categories")
      .update({ name, slug })
      .eq("id", id);

    if (error) {
      return {
        error: error.message.includes("duplicate")
          ? "Slug kategori sudah dipakai kategori lain."
          : "Gagal memperbarui kategori.",
        success: null,
      };
    }

    revalidateAllCatalogPaths();
    return { error: null, success: "Kategori berhasil diperbarui." };
  }

  const { error } = await supabase.from("categories").insert({ name, slug });
  if (error) {
    return {
      error: error.message.includes("duplicate")
        ? "Slug kategori sudah ada."
        : "Gagal menambahkan kategori.",
      success: null,
    };
  }

  revalidateAllCatalogPaths();
  return { error: null, success: "Kategori berhasil ditambahkan." };
}

export async function deleteCategoryAction(
  categoryId: string,
): Promise<ActionFeedback> {
  const { supabase, error: authError } = await requireAdminSupabase();
  if (!supabase || authError) {
    return { error: authError ?? "Akses ditolak.", success: null };
  }

  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", categoryId);

  if (error) {
    return { error: "Gagal menghapus kategori.", success: null };
  }

  revalidateAllCatalogPaths();
  return { error: null, success: "Kategori berhasil dihapus." };
}

export async function saveItemAction(
  _prevState: ActionFeedback,
  formData: FormData,
): Promise<ActionFeedback> {
  const { supabase, error: authError } = await requireAdminSupabase();
  if (!supabase || authError) {
    return { error: authError ?? "Akses ditolak.", success: null };
  }

  const id = String(formData.get("id") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const categoryIdRaw = String(formData.get("category_id") ?? "").trim();
  const descriptionRaw = String(formData.get("description") ?? "").trim();
  const priceRaw = Number(formData.get("price_per_day"));
  const stockRaw = Number(formData.get("stock"));
  const isActive = formData.get("is_active") === "on";
  const isFeatured = formData.get("is_featured") === "on";
  const removeImage = formData.get("remove_image") === "on";
  const currentImagePath =
    String(formData.get("current_image_path") ?? "").trim() || null;

  if (!name) {
    return { error: "Nama barang wajib diisi.", success: null };
  }

  if (!Number.isInteger(priceRaw) || priceRaw < 0) {
    return {
      error: "Harga per hari harus berupa bilangan bulat minimal 0.",
      success: null,
    };
  }

  if (!Number.isInteger(stockRaw) || stockRaw < 0) {
    return {
      error: "Stok harus berupa bilangan bulat minimal 0.",
      success: null,
    };
  }

  let nextImagePath: string | null = removeImage ? null : currentImagePath;
  let uploadedNewPath: string | null = null;
  const imageFile = formData.get("image_file");

  if (imageFile instanceof File && imageFile.size > 0) {
    if (imageFile.size > MAX_IMAGE_BYTES) {
      return {
        error: "Ukuran foto maksimal 5 MB.",
        success: null,
      };
    }

    const extension = ALLOWED_IMAGE_MIME_TO_EXT[imageFile.type];
    if (!extension) {
      return {
        error: "Format foto harus JPG, PNG, atau WebP.",
        success: null,
      };
    }

    const storagePath = `items/${Date.now()}-${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from(ITEM_IMAGES_BUCKET)
      .upload(storagePath, imageFile, {
        contentType: imageFile.type,
        upsert: false,
      });

    if (uploadError) {
      return {
        error: "Gagal mengunggah foto barang ke Storage.",
        success: null,
      };
    }

    uploadedNewPath = storagePath;
    nextImagePath = storagePath;
  }

  const payload = {
    category_id: categoryIdRaw || null,
    name,
    description: descriptionRaw || null,
    price_per_day: priceRaw,
    stock: stockRaw,
    image_path: nextImagePath,
    is_active: isActive,
    is_featured: isFeatured,
  };

  if (id) {
    const { error } = await supabase
      .from("items")
      .update(payload)
      .eq("id", id);

    if (error) {
      if (uploadedNewPath) {
        await supabase.storage
          .from(ITEM_IMAGES_BUCKET)
          .remove([uploadedNewPath]);
      }
      return { error: "Gagal memperbarui barang.", success: null };
    }

    if (
      currentImagePath &&
      currentImagePath !== nextImagePath &&
      !currentImagePath.startsWith("http")
    ) {
      await supabase.storage
        .from(ITEM_IMAGES_BUCKET)
        .remove([currentImagePath]);
    }

    revalidateAllCatalogPaths();
    return { error: null, success: "Barang berhasil diperbarui." };
  }

  const { error } = await supabase.from("items").insert(payload);

  if (error) {
    if (uploadedNewPath) {
      await supabase.storage
        .from(ITEM_IMAGES_BUCKET)
        .remove([uploadedNewPath]);
    }
    return { error: "Gagal menambahkan barang.", success: null };
  }

  revalidateAllCatalogPaths();
  return { error: null, success: "Barang berhasil ditambahkan." };
}

export async function toggleItemFlagAction(
  itemId: string,
  field: "is_active" | "is_featured",
  nextValue: boolean,
): Promise<ActionFeedback> {
  const { supabase, error: authError } = await requireAdminSupabase();
  if (!supabase || authError) {
    return { error: authError ?? "Akses ditolak.", success: null };
  }

  const updatePayload =
    field === "is_active"
      ? { is_active: nextValue }
      : { is_featured: nextValue };

  const { error } = await supabase
    .from("items")
    .update(updatePayload)
    .eq("id", itemId);

  if (error) {
    return { error: "Gagal memperbarui status barang.", success: null };
  }

  revalidateAllCatalogPaths();
  return { error: null, success: "Status barang diperbarui." };
}

export async function deleteItemAction(
  itemId: string,
): Promise<ActionFeedback> {
  const { supabase, error: authError } = await requireAdminSupabase();
  if (!supabase || authError) {
    return { error: authError ?? "Akses ditolak.", success: null };
  }

  const { data: existing } = await supabase
    .from("items")
    .select("image_path")
    .eq("id", itemId)
    .maybeSingle();

  const { error } = await supabase.from("items").delete().eq("id", itemId);
  if (error) {
    return { error: "Gagal menghapus barang.", success: null };
  }

  if (existing?.image_path && !existing.image_path.startsWith("http")) {
    await supabase.storage
      .from(ITEM_IMAGES_BUCKET)
      .remove([existing.image_path]);
  }

  revalidateAllCatalogPaths();
  return { error: null, success: "Barang berhasil dihapus." };
}

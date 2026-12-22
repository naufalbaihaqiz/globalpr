"use client";

import Image from "next/image";
import { useActionState, useState, useTransition } from "react";
import {
  deleteCategoryAction,
  deleteItemAction,
  logoutAdminAction,
  saveCategoryAction,
  saveItemAction,
  toggleItemFlagAction,
  type ActionFeedback,
} from "@/app/admin/actions";
import { Button, LinkButton } from "@/components/ui/Button";
import { formatRupiah } from "@/lib/config";
import { toSlug } from "@/lib/slug";
import { getItemImagePublicUrl } from "@/lib/supabase/storage";
import type { Category, Item } from "@/lib/types";

const INITIAL_FEEDBACK: ActionFeedback = {
  error: null,
  success: null,
};

interface AdminDashboardClientProps {
  adminEmail: string;
  categories: Category[];
  items: Item[];
}

export function AdminDashboardClient({
  adminEmail,
  categories,
  items,
}: AdminDashboardClientProps) {
  const [activeTab, setActiveTab] = useState<"items" | "categories">("items");
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryNameDraft, setCategoryNameDraft] = useState("");
  const [categorySlugDraft, setCategorySlugDraft] = useState("");
  const [actionMessage, setActionMessage] = useState<ActionFeedback>(
    INITIAL_FEEDBACK,
  );
  const [isMutating, startTransition] = useTransition();

  const [itemFormState, itemFormAction, isSavingItem] = useActionState(
    saveItemAction,
    INITIAL_FEEDBACK,
  );

  const [categoryFormState, categoryFormAction, isSavingCategory] =
    useActionState(saveCategoryAction, INITIAL_FEEDBACK);

  const categoryNameById = new Map(categories.map((cat) => [cat.id, cat.name]));

  const itemCountByCategory = new Map<string, number>();
  for (const item of items) {
    if (item.category_id) {
      itemCountByCategory.set(
        item.category_id,
        (itemCountByCategory.get(item.category_id) ?? 0) + 1,
      );
    }
  }

  function startEditCategory(category: Category) {
    setEditingCategory(category);
    setCategoryNameDraft(category.name);
    setCategorySlugDraft(category.slug);
    setActiveTab("categories");
  }

  function resetCategoryForm() {
    setEditingCategory(null);
    setCategoryNameDraft("");
    setCategorySlugDraft("");
  }

  function handleToggleFlag(
    item: Item,
    field: "is_active" | "is_featured",
    nextValue: boolean,
  ) {
    startTransition(async () => {
      const result = await toggleItemFlagAction(item.id, field, nextValue);
      setActionMessage(result);
    });
  }

  function handleDeleteItem(item: Item) {
    if (!window.confirm(`Hapus barang "${item.name}"?`)) {
      return;
    }

    startTransition(async () => {
      const result = await deleteItemAction(item.id);
      setActionMessage(result);
      if (editingItem?.id === item.id) {
        setEditingItem(null);
      }
    });
  }

  function handleDeleteCategory(category: Category) {
    if (
      !window.confirm(
        `Hapus kategori "${category.name}"? Barang dalam kategori ini tetap ada tanpa kategori.`,
      )
    ) {
      return;
    }

    startTransition(async () => {
      const result = await deleteCategoryAction(category.id);
      setActionMessage(result);
      if (editingCategory?.id === category.id) {
        resetCategoryForm();
      }
    });
  }

  const editingItemImageUrl = editingItem
    ? getItemImagePublicUrl(editingItem.image_path)
    : null;

  return (
    <div className="space-y-8">
      {/* Header panel admin */}
      <div className="flex flex-col gap-4 border-b border-[#E5E5E5] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-[#555555]">
            Panel Admin · {adminEmail}
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-[#111111] sm:text-3xl">
            Kelola Katalog &amp; Stok
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <LinkButton href="/katalog" variant="secondary">
            Lihat Katalog
          </LinkButton>
          <form action={logoutAdminAction}>
            <Button type="submit" variant="primary">
              Keluar
            </Button>
          </form>
        </div>
      </div>

      {/* Tab navigasi */}
      <div
        className="flex border-b border-[#E5E5E5]"
        role="tablist"
        aria-label="Bagian pengelolaan"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "items"}
          onClick={() => setActiveTab("items")}
          className={`border-b-2 px-5 py-3 text-sm font-medium transition-colors ${
            activeTab === "items"
              ? "border-[#111111] text-[#111111]"
              : "border-transparent text-[#555555] hover:text-[#111111]"
          }`}
        >
          Barang ({items.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "categories"}
          onClick={() => setActiveTab("categories")}
          className={`border-b-2 px-5 py-3 text-sm font-medium transition-colors ${
            activeTab === "categories"
              ? "border-[#111111] text-[#111111]"
              : "border-transparent text-[#555555] hover:text-[#111111]"
          }`}
        >
          Kategori ({categories.length})
        </button>
      </div>

      {actionMessage.error ? (
        <div
          role="alert"
          className="border border-[#111111] px-4 py-3 text-xs text-[#111111]"
        >
          {actionMessage.error}
        </div>
      ) : null}

      {actionMessage.success ? (
        <div
          role="status"
          className="border border-[#E5E5E5] px-4 py-3 text-xs text-[#111111]"
        >
          {actionMessage.success}
        </div>
      ) : null}

      {activeTab === "items" ? (
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Form tambah / ubah barang */}
          <div className="border border-[#E5E5E5] p-6 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-base font-semibold text-[#111111]">
                {editingItem ? "Ubah Barang" : "Tambah Barang"}
              </h2>
              {editingItem ? (
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="text-xs text-[#555555] underline underline-offset-4 hover:text-[#111111]"
                >
                  Batal ubah
                </button>
              ) : null}
            </div>

            <form
              key={editingItem?.id ?? "new-item"}
              action={itemFormAction}
              className="mt-5 space-y-4"
            >
              <input type="hidden" name="id" value={editingItem?.id ?? ""} />
              <input
                type="hidden"
                name="current_image_path"
                value={editingItem?.image_path ?? ""}
              />

              <div>
                <label
                  htmlFor="item-name"
                  className="block text-xs font-medium uppercase tracking-wider text-[#555555]"
                >
                  Nama Barang
                </label>
                <input
                  id="item-name"
                  name="name"
                  type="text"
                  required
                  defaultValue={editingItem?.name ?? ""}
                  placeholder="Contoh: Sony A7 IV (Body Only)"
                  className="mt-1.5 w-full border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="item-category"
                  className="block text-xs font-medium uppercase tracking-wider text-[#555555]"
                >
                  Kategori
                </label>
                <select
                  id="item-category"
                  name="category_id"
                  defaultValue={editingItem?.category_id ?? ""}
                  className="mt-1.5 w-full border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                >
                  <option value="">Tanpa kategori</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="item-price"
                    className="block text-xs font-medium uppercase tracking-wider text-[#555555]"
                  >
                    Harga / Hari (Rp)
                  </label>
                  <input
                    id="item-price"
                    name="price_per_day"
                    type="number"
                    min={0}
                    step={1000}
                    required
                    defaultValue={editingItem?.price_per_day ?? 0}
                    className="mt-1.5 w-full border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="item-stock"
                    className="block text-xs font-medium uppercase tracking-wider text-[#555555]"
                  >
                    Stok (Unit)
                  </label>
                  <input
                    id="item-stock"
                    name="stock"
                    type="number"
                    min={0}
                    step={1}
                    required
                    defaultValue={editingItem?.stock ?? 1}
                    className="mt-1.5 w-full border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="item-description"
                  className="block text-xs font-medium uppercase tracking-wider text-[#555555]"
                >
                  Deskripsi
                </label>
                <textarea
                  id="item-description"
                  name="description"
                  rows={3}
                  defaultValue={editingItem?.description ?? ""}
                  placeholder="Kelengkapan unit, catatan singkat, dll."
                  className="mt-1.5 w-full border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="item-image"
                  className="block text-xs font-medium uppercase tracking-wider text-[#555555]"
                >
                  Foto Produk (JPG/PNG/WebP, maks. 5 MB)
                </label>
                <input
                  id="item-image"
                  name="image_file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="mt-1.5 block w-full text-xs text-[#555555] file:mr-3 file:border file:border-[#111111] file:bg-[#FFFFFF] file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-[#111111]"
                />

                {editingItemImageUrl ? (
                  <div className="mt-3 flex items-center gap-3 border border-[#E5E5E5] p-2.5">
                    <div className="relative h-14 w-16 shrink-0 overflow-hidden border border-[#E5E5E5]">
                      <Image
                        src={editingItemImageUrl}
                        alt={editingItem?.name ?? "Foto saat ini"}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <label className="flex items-center gap-2 text-xs text-[#555555]">
                      <input
                        type="checkbox"
                        name="remove_image"
                        className="h-4 w-4 accent-[#111111]"
                      />
                      Hapus foto saat ini
                    </label>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="flex items-center gap-2 text-sm text-[#111111]">
                  <input
                    type="checkbox"
                    name="is_active"
                    defaultChecked={editingItem ? editingItem.is_active : true}
                    className="h-4 w-4 accent-[#111111]"
                  />
                  Aktif di katalog
                </label>

                <label className="flex items-center gap-2 text-sm text-[#111111]">
                  <input
                    type="checkbox"
                    name="is_featured"
                    defaultChecked={editingItem?.is_featured ?? false}
                    className="h-4 w-4 accent-[#111111]"
                  />
                  Tampilkan di unggulan
                </label>
              </div>

              {itemFormState.error ? (
                <p
                  role="alert"
                  className="border border-[#111111] px-3 py-2 text-xs text-[#111111]"
                >
                  {itemFormState.error}
                </p>
              ) : null}

              {itemFormState.success ? (
                <p
                  role="status"
                  className="border border-[#E5E5E5] px-3 py-2 text-xs text-[#111111]"
                >
                  {itemFormState.success}
                </p>
              ) : null}

              <Button
                type="submit"
                variant="primary"
                disabled={isSavingItem}
                className="w-full"
              >
                {isSavingItem
                  ? "Menyimpan..."
                  : editingItem
                    ? "Simpan Perubahan"
                    : "Tambah Barang"}
              </Button>
            </form>
          </div>

          {/* Daftar barang */}
          <div className="space-y-4 lg:col-span-7">
            <h2 className="font-heading text-base font-semibold text-[#111111]">
              Daftar Semua Barang
            </h2>

            {items.length === 0 ? (
              <div className="border border-[#E5E5E5] p-8 text-center text-sm text-[#555555]">
                Belum ada barang. Tambahkan barang pertama di formulir sebelah.
              </div>
            ) : (
              <ul className="divide-y divide-[#E5E5E5] border border-[#E5E5E5]">
                {items.map((item) => {
                  const imageUrl = getItemImagePublicUrl(item.image_path);
                  const categoryName = item.category_id
                    ? (categoryNameById.get(item.category_id) ?? "Tanpa kategori")
                    : "Tanpa kategori";

                  return (
                    <li key={item.id} className="space-y-3 p-4">
                      <div className="flex items-start gap-4">
                        <div className="relative h-16 w-20 shrink-0 overflow-hidden border border-[#E5E5E5]">
                          {imageUrl ? (
                            <Image
                              src={imageUrl}
                              alt={item.name}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[10px] text-[#555555]">
                              Tanpa foto
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-heading text-sm font-semibold text-[#111111]">
                              {item.name}
                            </p>
                            {!item.is_active ? (
                              <span className="border border-[#E5E5E5] px-2 py-0.5 text-[11px] text-[#555555]">
                                Nonaktif
                              </span>
                            ) : null}
                            {item.is_featured ? (
                              <span className="border border-[#111111] px-2 py-0.5 text-[11px] text-[#111111]">
                                Unggulan
                              </span>
                            ) : null}
                          </div>

                          <p className="mt-1 text-xs text-[#555555]">
                            {categoryName} · {formatRupiah(item.price_per_day)}
                            /hari ·{" "}
                            {item.stock === 0
                              ? "Stok habis (0)"
                              : `Stok: ${item.stock} unit`}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          disabled={isMutating}
                          onClick={() =>
                            handleToggleFlag(item, "is_active", !item.is_active)
                          }
                          className="border border-[#E5E5E5] px-3 py-1.5 text-xs text-[#111111] hover:border-[#111111] disabled:opacity-40"
                        >
                          {item.is_active ? "Nonaktifkan" : "Aktifkan"}
                        </button>

                        <button
                          type="button"
                          disabled={isMutating}
                          onClick={() =>
                            handleToggleFlag(
                              item,
                              "is_featured",
                              !item.is_featured,
                            )
                          }
                          className="border border-[#E5E5E5] px-3 py-1.5 text-xs text-[#111111] hover:border-[#111111] disabled:opacity-40"
                        >
                          {item.is_featured
                            ? "Hapus Unggulan"
                            : "Jadikan Unggulan"}
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditingItem(item)}
                          className="border border-[#111111] px-3 py-1.5 text-xs font-medium text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF]"
                        >
                          Ubah
                        </button>

                        <button
                          type="button"
                          disabled={isMutating}
                          onClick={() => handleDeleteItem(item)}
                          className="ml-auto text-xs text-[#555555] underline underline-offset-4 hover:text-[#111111] disabled:opacity-40"
                        >
                          Hapus
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Form tambah / ubah kategori */}
          <div className="border border-[#E5E5E5] p-6 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-base font-semibold text-[#111111]">
                {editingCategory ? "Ubah Kategori" : "Tambah Kategori"}
              </h2>
              {editingCategory ? (
                <button
                  type="button"
                  onClick={resetCategoryForm}
                  className="text-xs text-[#555555] underline underline-offset-4 hover:text-[#111111]"
                >
                  Batal ubah
                </button>
              ) : null}
            </div>

            <form action={categoryFormAction} className="mt-5 space-y-4">
              <input
                type="hidden"
                name="id"
                value={editingCategory?.id ?? ""}
              />

              <div>
                <label
                  htmlFor="category-name"
                  className="block text-xs font-medium uppercase tracking-wider text-[#555555]"
                >
                  Nama Kategori
                </label>
                <input
                  id="category-name"
                  name="name"
                  type="text"
                  required
                  value={categoryNameDraft}
                  onChange={(event) => {
                    const nextName = event.target.value;
                    setCategoryNameDraft(nextName);
                    if (!editingCategory) {
                      setCategorySlugDraft(toSlug(nextName));
                    }
                  }}
                  placeholder="Contoh: Kamera Mirrorless"
                  className="mt-1.5 w-full border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="category-slug"
                  className="block text-xs font-medium uppercase tracking-wider text-[#555555]"
                >
                  Slug
                </label>
                <input
                  id="category-slug"
                  name="slug"
                  type="text"
                  required
                  value={categorySlugDraft}
                  onChange={(event) => setCategorySlugDraft(event.target.value)}
                  placeholder="kamera-mirrorless"
                  className="mt-1.5 w-full border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                />
              </div>

              {categoryFormState.error ? (
                <p
                  role="alert"
                  className="border border-[#111111] px-3 py-2 text-xs text-[#111111]"
                >
                  {categoryFormState.error}
                </p>
              ) : null}

              {categoryFormState.success ? (
                <p
                  role="status"
                  className="border border-[#E5E5E5] px-3 py-2 text-xs text-[#111111]"
                >
                  {categoryFormState.success}
                </p>
              ) : null}

              <Button
                type="submit"
                variant="primary"
                disabled={isSavingCategory}
                className="w-full"
              >
                {isSavingCategory
                  ? "Menyimpan..."
                  : editingCategory
                    ? "Simpan Kategori"
                    : "Tambah Kategori"}
              </Button>
            </form>
          </div>

          {/* Daftar kategori */}
          <div className="space-y-4 lg:col-span-7">
            <h2 className="font-heading text-base font-semibold text-[#111111]">
              Daftar Kategori
            </h2>

            {categories.length === 0 ? (
              <div className="border border-[#E5E5E5] p-8 text-center text-sm text-[#555555]">
                Belum ada kategori.
              </div>
            ) : (
              <ul className="divide-y divide-[#E5E5E5] border border-[#E5E5E5]">
                {categories.map((category) => (
                  <li
                    key={category.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-heading text-sm font-semibold text-[#111111]">
                        {category.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[#555555]">
                        /{category.slug} ·{" "}
                        {itemCountByCategory.get(category.id) ?? 0} barang
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => startEditCategory(category)}
                        className="border border-[#111111] px-3 py-1.5 text-xs font-medium text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF]"
                      >
                        Ubah
                      </button>
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() => handleDeleteCategory(category)}
                        className="text-xs text-[#555555] underline underline-offset-4 hover:text-[#111111] disabled:opacity-40"
                      >
                        Hapus
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

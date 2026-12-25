"use client";

import { ExternalLink, LogOut, Pencil, Plus, Trash2 } from "lucide-react";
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
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            Panel Admin · {adminEmail}
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground">
            Kelola Katalog &amp; Stok
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <LinkButton href="/katalog" variant="secondary">
            <ExternalLink aria-hidden="true" className="size-4 shrink-0" />
            <span>Lihat Katalog</span>
          </LinkButton>
          <form action={logoutAdminAction}>
            <Button type="submit" variant="danger">
              <LogOut aria-hidden="true" className="size-4 shrink-0" />
              <span>Keluar</span>
            </Button>
          </form>
        </div>
      </div>

      {/* Tab navigasi */}
      <div
        className="flex gap-2 border-b border-border"
        role="tablist"
        aria-label="Bagian pengelolaan"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "items"}
          onClick={() => setActiveTab("items")}
          className={`min-h-11 border-b-2 px-5 py-3 text-sm font-semibold transition-colors ${
            activeTab === "items"
              ? "border-accent text-accent"
              : "border-transparent text-muted hover:text-foreground"
          }`}
        >
          Barang ({items.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "categories"}
          onClick={() => setActiveTab("categories")}
          className={`min-h-11 border-b-2 px-5 py-3 text-sm font-semibold transition-colors ${
            activeTab === "categories"
              ? "border-accent text-accent"
              : "border-transparent text-muted hover:text-foreground"
          }`}
        >
          Kategori ({categories.length})
        </button>
      </div>

      {actionMessage.error ? (
        <div
          role="alert"
          className="rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          {actionMessage.error}
        </div>
      ) : null}

      {actionMessage.success ? (
        <div
          role="status"
          className="rounded-xl border border-success-border bg-success-soft px-4 py-3 text-sm text-success"
        >
          {actionMessage.success}
        </div>
      ) : null}

      {activeTab === "items" ? (
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Form tambah / ubah barang */}
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-lg font-bold text-foreground">
                {editingItem ? "Ubah Barang" : "Tambah Barang"}
              </h2>
              {editingItem ? (
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="min-h-10 px-2 text-sm font-medium text-muted underline underline-offset-4 hover:text-foreground"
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
                  className="block text-xs font-semibold uppercase tracking-widest text-muted"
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
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-accent focus:bg-surface focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="item-category"
                  className="block text-xs font-semibold uppercase tracking-widest text-muted"
                >
                  Kategori
                </label>
                <select
                  id="item-category"
                  name="category_id"
                  defaultValue={editingItem?.category_id ?? ""}
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-accent focus:bg-surface focus:outline-none"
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
                    className="block text-xs font-semibold uppercase tracking-widest text-muted"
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
                    className="mt-1.5 min-h-11 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-accent focus:bg-surface focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="item-stock"
                    className="block text-xs font-semibold uppercase tracking-widest text-muted"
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
                    className="mt-1.5 min-h-11 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-accent focus:bg-surface focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="item-description"
                  className="block text-xs font-semibold uppercase tracking-widest text-muted"
                >
                  Deskripsi
                </label>
                <textarea
                  id="item-description"
                  name="description"
                  rows={3}
                  defaultValue={editingItem?.description ?? ""}
                  placeholder="Kelengkapan unit, catatan singkat, dll."
                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-accent focus:bg-surface focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="item-image"
                  className="block text-xs font-semibold uppercase tracking-widest text-muted"
                >
                  Foto Produk (JPG/PNG/WebP, maks. 5 MB)
                </label>
                <input
                  id="item-image"
                  name="image_file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="mt-1.5 block w-full text-xs text-muted file:mr-3 file:min-h-10 file:rounded-xl file:border file:border-accent-border file:bg-accent-soft file:px-3.5 file:py-1.5 file:text-xs file:font-semibold file:text-accent hover:file:bg-accent hover:file:text-white"
                />

                {editingItemImageUrl ? (
                  <div className="mt-3 flex items-center gap-3 rounded-xl border border-border bg-background p-3">
                    <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-lg border border-border bg-surface">
                      <Image
                        src={editingItemImageUrl}
                        alt={editingItem?.name ?? "Foto saat ini"}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <label className="flex items-center gap-2 text-xs text-muted">
                      <input
                        type="checkbox"
                        name="remove_image"
                        className="h-4 w-4 accent-[#2563EB]"
                      />
                      Hapus foto saat ini
                    </label>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="flex min-h-10 items-center gap-2 text-sm text-foreground">
                  <input
                    type="checkbox"
                    name="is_active"
                    defaultChecked={editingItem ? editingItem.is_active : true}
                    className="h-4 w-4 accent-[#2563EB]"
                  />
                  Aktif di katalog
                </label>

                <label className="flex min-h-10 items-center gap-2 text-sm text-foreground">
                  <input
                    type="checkbox"
                    name="is_featured"
                    defaultChecked={editingItem?.is_featured ?? false}
                    className="h-4 w-4 accent-[#2563EB]"
                  />
                  Tampilkan di unggulan
                </label>
              </div>

              {itemFormState.error ? (
                <p
                  role="alert"
                  className="rounded-xl border border-danger-border bg-danger-soft px-3.5 py-2.5 text-sm text-danger"
                >
                  {itemFormState.error}
                </p>
              ) : null}

              {itemFormState.success ? (
                <p
                  role="status"
                  className="rounded-xl border border-success-border bg-success-soft px-3.5 py-2.5 text-sm text-success"
                >
                  {itemFormState.success}
                </p>
              ) : null}

              <Button
                type="submit"
                variant="primary"
                disabled={isSavingItem}
                className="min-h-12 w-full"
              >
                {!editingItem ? (
                  <Plus aria-hidden="true" className="size-4 shrink-0" />
                ) : null}
                <span>
                  {isSavingItem
                    ? "Menyimpan..."
                    : editingItem
                      ? "Simpan Perubahan"
                      : "Tambah Barang"}
                </span>
              </Button>
            </form>
          </div>

          {/* Daftar barang */}
          <div className="space-y-4 lg:col-span-7">
            <h2 className="font-heading text-lg font-bold text-foreground">
              Daftar Semua Barang
            </h2>

            {items.length === 0 ? (
              <div className="rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted shadow-xs">
                Belum ada barang. Tambahkan barang pertama di formulir sebelah.
              </div>
            ) : (
              <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
                {items.map((item) => {
                  const imageUrl = getItemImagePublicUrl(item.image_path);
                  const categoryName = item.category_id
                    ? (categoryNameById.get(item.category_id) ?? "Tanpa kategori")
                    : "Tanpa kategori";

                  return (
                    <li key={item.id} className="space-y-3 p-4 sm:p-5">
                      <div className="flex items-start gap-4">
                        <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-border bg-surface-subtle">
                          {imageUrl ? (
                            <Image
                              src={imageUrl}
                              alt={item.name}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[11px] text-muted">
                              Tanpa foto
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-heading text-base font-bold text-foreground">
                              {item.name}
                            </p>
                            {item.is_active ? (
                              <span className="rounded-full border border-success-border bg-success-soft px-2.5 py-0.5 text-xs font-semibold text-success">
                                Aktif
                              </span>
                            ) : (
                              <span className="rounded-full border border-border bg-surface-subtle px-2.5 py-0.5 text-xs font-medium text-muted">
                                Nonaktif
                              </span>
                            )}
                            {item.is_featured ? (
                              <span className="rounded-full border border-accent-border bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent">
                                Unggulan
                              </span>
                            ) : null}
                            {item.stock === 0 ? (
                              <span className="rounded-full border border-danger-border bg-danger-soft px-2.5 py-0.5 text-xs font-semibold text-danger">
                                Stok habis
                              </span>
                            ) : null}
                          </div>

                          <p className="mt-1 text-sm text-muted">
                            {categoryName} · {formatRupiah(item.price_per_day)}
                            /hari · Stok: {item.stock} unit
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
                          className="min-h-10 rounded-xl border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-foreground/40 hover:bg-surface-subtle disabled:opacity-40"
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
                          className="min-h-10 rounded-xl border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-foreground/40 hover:bg-surface-subtle disabled:opacity-40"
                        >
                          {item.is_featured
                            ? "Hapus Unggulan"
                            : "Jadikan Unggulan"}
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditingItem(item)}
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-accent-border bg-accent-soft px-3.5 py-1.5 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-white"
                        >
                          <Pencil aria-hidden="true" className="size-3.5" />
                          <span>Ubah</span>
                        </button>

                        <button
                          type="button"
                          disabled={isMutating}
                          onClick={() => handleDeleteItem(item)}
                          className="ml-auto inline-flex min-h-10 items-center gap-1 px-2 text-xs font-medium text-muted hover:text-danger hover:underline disabled:opacity-40"
                        >
                          <Trash2 aria-hidden="true" className="size-3.5" />
                          <span>Hapus</span>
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
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-lg font-bold text-foreground">
                {editingCategory ? "Ubah Kategori" : "Tambah Kategori"}
              </h2>
              {editingCategory ? (
                <button
                  type="button"
                  onClick={resetCategoryForm}
                  className="min-h-10 px-2 text-sm text-muted underline underline-offset-4 hover:text-foreground"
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
                  className="block text-xs font-semibold uppercase tracking-widest text-muted"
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
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-accent focus:bg-surface focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="category-slug"
                  className="block text-xs font-semibold uppercase tracking-widest text-muted"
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
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-accent focus:bg-surface focus:outline-none"
                />
              </div>

              {categoryFormState.error ? (
                <p
                  role="alert"
                  className="rounded-xl border border-danger-border bg-danger-soft px-3.5 py-2.5 text-sm text-danger"
                >
                  {categoryFormState.error}
                </p>
              ) : null}

              {categoryFormState.success ? (
                <p
                  role="status"
                  className="rounded-xl border border-success-border bg-success-soft px-3.5 py-2.5 text-sm text-success"
                >
                  {categoryFormState.success}
                </p>
              ) : null}

              <Button
                type="submit"
                variant="primary"
                disabled={isSavingCategory}
                className="min-h-12 w-full"
              >
                {!editingCategory ? (
                  <Plus aria-hidden="true" className="size-4 shrink-0" />
                ) : null}
                <span>
                  {isSavingCategory
                    ? "Menyimpan..."
                    : editingCategory
                      ? "Simpan Kategori"
                      : "Tambah Kategori"}
                </span>
              </Button>
            </form>
          </div>

          {/* Daftar kategori */}
          <div className="space-y-4 lg:col-span-7">
            <h2 className="font-heading text-lg font-bold text-foreground">
              Daftar Kategori
            </h2>

            {categories.length === 0 ? (
              <div className="rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted shadow-xs">
                Belum ada kategori.
              </div>
            ) : (
              <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
                {categories.map((category) => (
                  <li
                    key={category.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                  >
                    <div>
                      <p className="font-heading text-base font-bold text-foreground">
                        {category.name}
                      </p>
                      <p className="mt-0.5 text-sm text-muted">
                        /{category.slug} ·{" "}
                        {itemCountByCategory.get(category.id) ?? 0} barang
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => startEditCategory(category)}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-accent-border bg-accent-soft px-3.5 py-1.5 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-white"
                      >
                        <Pencil aria-hidden="true" className="size-3.5" />
                        <span>Ubah</span>
                      </button>
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() => handleDeleteCategory(category)}
                        className="inline-flex min-h-10 items-center gap-1 px-2 text-xs font-medium text-muted hover:text-danger hover:underline disabled:opacity-40"
                      >
                        <Trash2 aria-hidden="true" className="size-3.5" />
                        <span>Hapus</span>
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

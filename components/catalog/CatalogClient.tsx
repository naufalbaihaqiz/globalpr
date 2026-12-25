"use client";

import { ArrowRight, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useBooking } from "@/components/booking/BookingProvider";
import { ItemCard } from "@/components/catalog/ItemCard";
import { LinkButton } from "@/components/ui/Button";
import type { Category, Item } from "@/lib/types";

interface CatalogClientProps {
  categories: Category[];
  items: Item[];
  isPreviewData: boolean;
  initialCategorySlug?: string;
}

export function CatalogClient({
  categories,
  items,
  isPreviewData,
  initialCategorySlug = "",
}: CatalogClientProps) {
  const [selectedSlug, setSelectedSlug] = useState(initialCategorySlug);
  const [searchQuery, setSearchQuery] = useState("");
  const { totalSelectedUnits, selectedItemCount, reconcileWithCatalog } =
    useBooking();

  useEffect(() => {
    reconcileWithCatalog(items);
  }, [items, reconcileWithCatalog]);

  const categoryNameById = useMemo(
    () => new Map(categories.map((cat) => [cat.id, cat.name])),
    [categories],
  );

  const selectedCategoryId = useMemo(() => {
    if (!selectedSlug) {
      return null;
    }
    return categories.find((cat) => cat.slug === selectedSlug)?.id ?? null;
  }, [categories, selectedSlug]);

  const filteredItems = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return items.filter((item) => {
      if (selectedCategoryId && item.category_id !== selectedCategoryId) {
        return false;
      }

      if (normalizedQuery) {
        return item.name.toLowerCase().includes(normalizedQuery);
      }

      return true;
    });
  }, [items, selectedCategoryId, searchQuery]);

  return (
    <div className="space-y-8">
      {isPreviewData ? (
        <div className="rounded-xl border border-accent-border bg-accent-soft px-4 py-3 text-sm text-foreground">
          <span className="font-semibold text-accent">Mode pratinjau:</span>{" "}
          Variabel Supabase belum diatur, sehingga daftar di bawah menampilkan
          data contoh sementara.
        </div>
      ) : null}

      <div className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6">
        <div className="w-full sm:max-w-md">
          <label
            htmlFor="catalog-search"
            className="block text-xs font-semibold uppercase tracking-widest text-muted"
          >
            Cari nama barang
          </label>
          <div className="relative mt-2">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
            />
            <input
              id="catalog-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Contoh: Sony A7, lensa 24-70, Godox..."
              className="min-h-11 w-full rounded-xl border border-border bg-background py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted focus:border-accent focus:bg-surface focus:outline-none"
            />
          </div>
        </div>

        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter kategori"
        >
          <button
            type="button"
            onClick={() => setSelectedSlug("")}
            className={`min-h-10 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
              selectedSlug === ""
                ? "border-accent bg-accent text-white shadow-xs"
                : "border-border bg-background text-foreground hover:border-accent/50 hover:bg-accent-soft"
            }`}
          >
            Semua ({items.length})
          </button>

          {categories.map((category) => {
            const isSelected = selectedSlug === category.slug;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => setSelectedSlug(category.slug)}
                className={`min-h-10 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  isSelected
                    ? "border-accent bg-accent text-white shadow-xs"
                    : "border-border bg-background text-foreground hover:border-accent/50 hover:bg-accent-soft"
                }`}
              >
                {category.name}
              </button>
            );
          })}
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface px-6 py-12 text-center shadow-xs">
          <p className="font-heading text-base font-bold text-foreground">
            Barang tidak ditemukan
          </p>
          <p className="mt-2 text-sm text-muted">
            Coba ubah kata kunci pencarian atau pilih kategori lain.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              sample={isPreviewData}
              categoryName={
                item.category_id
                  ? (categoryNameById.get(item.category_id) ?? null)
                  : null
              }
            />
          ))}
        </div>
      )}

      {totalSelectedUnits > 0 ? (
        <div className="sticky bottom-4 z-20 rounded-2xl border-2 border-accent bg-surface p-4 text-foreground shadow-lg sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-heading text-sm font-bold text-foreground">
                {selectedItemCount} jenis barang dipilih ({totalSelectedUnits}{" "}
                unit)
              </p>
              <p className="text-sm text-muted">
                Lanjutkan ke halaman booking untuk memilih tanggal dan melihat
                estimasi total sewa.
              </p>
            </div>
            <LinkButton href="/booking" variant="primary" className="shrink-0">
              <span>Lanjut ke Booking</span>
              <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
            </LinkButton>
          </div>
        </div>
      ) : null}
    </div>
  );
}

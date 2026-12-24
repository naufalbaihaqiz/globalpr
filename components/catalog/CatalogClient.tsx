"use client";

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
      <div className="grid items-end gap-4 border-y border-border py-4 lg:grid-cols-[minmax(0,1fr)_minmax(14rem,0.45fr)]">
        <div className="w-full lg:order-last">
          <label
            htmlFor="catalog-search"
            className="sr-only"
          >
            Cari nama barang
          </label>
          <input
            id="catalog-search"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Cari nama barang"
            className="min-h-11 w-full border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted focus-visible:border-foreground"
          />
        </div>

        <div
          className="flex flex-wrap gap-x-5 gap-y-1"
          role="group"
          aria-label="Filter kategori"
        >
          <button
            type="button"
            onClick={() => setSelectedSlug("")}
            aria-pressed={selectedSlug === ""}
            className={`min-h-11 border-b px-0.5 text-sm font-medium ${
              selectedSlug === ""
                ? "border-foreground text-foreground"
                : "border-transparent text-muted hover:border-border hover:text-foreground"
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
                aria-pressed={isSelected}
                className={`min-h-11 border-b px-0.5 text-left text-sm font-medium ${
                  isSelected
                    ? "border-foreground text-foreground"
                    : "border-transparent text-muted hover:border-border hover:text-foreground"
                }`}
              >
                {category.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap justify-between gap-2 text-sm text-muted">
        <p role="status">{filteredItems.length} barang</p>
        {isPreviewData ? <p>Pratinjau dengan data contoh dan ilustrasi.</p> : null}
      </div>

      {filteredItems.length === 0 ? (
        <div className="border-t border-border py-10">
          <p className="font-heading text-base font-bold text-foreground">
            Barang tidak ditemukan
          </p>
          <p className="mt-2 text-sm text-muted">
            Coba ubah kata kunci pencarian atau pilih kategori lain.
          </p>
        </div>
      ) : (
        <div className="grid gap-x-9 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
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
        <div className="sticky bottom-0 z-20 border-t border-foreground bg-background py-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-heading text-sm font-bold text-foreground">
                {selectedItemCount} jenis barang dipilih ({totalSelectedUnits}{" "}
                unit)
              </p>
            </div>
            <LinkButton href="/booking" variant="primary" className="shrink-0">
              Lanjut ke Booking
            </LinkButton>
          </div>
        </div>
      ) : null}
    </div>
  );
}

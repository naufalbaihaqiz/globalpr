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
      {isPreviewData ? (
        <div className="border border-[#E5E5E5] p-4 text-xs leading-relaxed text-[#555555]">
          <span className="font-medium text-[#111111]">Mode pratinjau:</span>{" "}
          Variabel Supabase belum diatur, sehingga daftar di bawah menampilkan
          data contoh sementara.
        </div>
      ) : null}

      <div className="flex flex-col gap-4 border-b border-[#E5E5E5] pb-6">
        <div className="w-full sm:max-w-md">
          <label
            htmlFor="catalog-search"
            className="block text-xs font-medium uppercase tracking-wider text-[#555555]"
          >
            Cari nama barang
          </label>
          <input
            id="catalog-search"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Contoh: Sony A7, lensa 24-70, Godox..."
            className="mt-2 w-full border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#555555] focus:border-[#111111] focus:outline-none"
          />
        </div>

        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter kategori"
        >
          <button
            type="button"
            onClick={() => setSelectedSlug("")}
            className={`border px-3.5 py-2 text-xs font-medium transition-colors ${
              selectedSlug === ""
                ? "border-[#111111] bg-[#111111] text-[#FFFFFF]"
                : "border-[#E5E5E5] bg-[#FFFFFF] text-[#111111] hover:border-[#111111]"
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
                className={`border px-3.5 py-2 text-xs font-medium transition-colors ${
                  isSelected
                    ? "border-[#111111] bg-[#111111] text-[#FFFFFF]"
                    : "border-[#E5E5E5] bg-[#FFFFFF] text-[#111111] hover:border-[#111111]"
                }`}
              >
                {category.name}
              </button>
            );
          })}
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="border border-[#E5E5E5] px-6 py-12 text-center">
          <p className="font-heading text-base font-semibold text-[#111111]">
            Barang tidak ditemukan
          </p>
          <p className="mt-2 text-sm text-[#555555]">
            Coba ubah kata kunci pencarian atau pilih kategori lain.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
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
        <div className="sticky bottom-4 z-20 border border-[#111111] bg-[#FFFFFF] p-4 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-heading text-sm font-semibold text-[#111111]">
                {selectedItemCount} jenis barang dipilih ({totalSelectedUnits}{" "}
                unit)
              </p>
              <p className="text-xs text-[#555555]">
                Lanjutkan ke halaman booking untuk memilih tanggal dan melihat
                estimasi promo.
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

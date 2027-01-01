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

      <div className="flex flex-col gap-5 rounded-xl border border-border/80 bg-surface p-5 shadow-xs sm:p-6">
        <div className="w-full sm:max-w-md">
          <label
            htmlFor="catalog-search"
            className="block text-xs font-semibold uppercase tracking-[0.16em] text-slate-600"
          >
            Cari nama barang
          </label>
          <div className="relative mt-2">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
            />
            <input
              id="catalog-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Contoh: Sony A7, lensa 24-70, Godox..."
              className="min-h-11 w-full rounded-lg border border-border bg-background py-2.5 pl-10 pr-4 text-sm text-slate-950 placeholder:text-slate-400 focus:border-slate-800 focus:bg-surface focus:outline-none"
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
            className={`min-h-10 rounded-lg border px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
              selectedSlug === ""
                ? "border-slate-900 bg-slate-900 text-white shadow-xs"
                : "border-border bg-background text-slate-800 hover:border-slate-800/50 hover:bg-surface"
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
                className={`min-h-10 rounded-lg border px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? "border-slate-900 bg-slate-900 text-white shadow-xs"
                    : "border-border bg-background text-slate-800 hover:border-slate-800/50 hover:bg-surface"
                }`}
              >
                {category.name}
              </button>
            );
          })}
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface px-6 py-12 text-center shadow-xs">
          <p className="font-heading text-base font-bold text-slate-950">
            Barang tidak ditemukan
          </p>
          <p className="mt-2 text-sm text-slate-600">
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
        <div className="sticky bottom-4 z-20 rounded-xl border border-slate-800 bg-slate-950 p-4 text-white shadow-xl sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-heading text-sm font-bold text-white tabular-nums">
                {selectedItemCount} jenis barang dipilih ({totalSelectedUnits}{" "}
                unit)
              </p>
              <p className="text-sm text-slate-400">
                Lanjutkan ke halaman booking untuk memilih tanggal dan melihat
                estimasi total sewa.
              </p>
            </div>
            <LinkButton
              href="/booking"
              variant="secondary"
              className="shrink-0 border-white bg-white text-slate-950 hover:border-slate-200 hover:bg-slate-200 hover:text-slate-950"
            >
              <span>Lanjut ke Booking</span>
              <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
            </LinkButton>
          </div>
        </div>
      ) : null}
    </div>
  );
}

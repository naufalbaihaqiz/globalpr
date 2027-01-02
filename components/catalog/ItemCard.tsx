"use client";

import { Minus, Plus } from "lucide-react";
import { useBooking } from "@/components/booking/BookingProvider";
import { EquipmentPhoto } from "@/components/catalog/EquipmentPhoto";
import { Button } from "@/components/ui/Button";
import { formatRupiah } from "@/lib/config";
import { clampQuantityToStock } from "@/lib/pricing";
import type { Item } from "@/lib/types";

interface ItemCardProps {
  item: Item;
  categoryName: string | null;
  sample?: boolean;
}

export function ItemCard({ item, categoryName, sample }: ItemCardProps) {
  const { quantities, incrementItem, decrementItem } = useBooking();
  const rawSelected = quantities[item.id] ?? 0;
  const selectedQuantity = clampQuantityToStock(rawSelected, item.stock);
  const isOutOfStock = item.stock <= 0;

  return (
    <article className="group flex min-w-0 flex-col rounded-xl border border-border/80 bg-surface shadow-[0_2px_10px_rgba(6,20,27,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-800/40 hover:shadow-[0_12px_28px_rgba(6,20,27,0.08)]">
      <EquipmentPhoto item={item} sample={sample} />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold uppercase tracking-[0.14em] text-slate-400">
            {categoryName ?? "Perlengkapan"}
          </span>
          {isOutOfStock ? (
            <span className="rounded-md border border-danger-border bg-danger-soft px-2 py-0.5 text-[11px] font-semibold text-danger">
              Stok habis
            </span>
          ) : (
            <span className="rounded-md border border-border bg-background px-2 py-0.5 text-[11px] font-semibold text-slate-800 tabular-nums">
              {item.stock} unit tersedia
            </span>
          )}
        </div>

        <h3 className="mt-2 font-heading text-lg font-bold leading-snug text-slate-950">
          {item.name}
        </h3>

        {item.description ? (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
            {(sample
              ? item.description.replace(/^\[CONTOH\]\s*/, "")
              : item.description
            ).replace(/(?<!\.)\.\s*$/, "")}
          </p>
        ) : null}

        <div className="mt-auto pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-border/70 pt-4">
            <div className="rounded-lg border border-slate-800/25 bg-background/70 px-3 py-1.5">
              <p className="font-heading text-sm font-bold tabular-nums text-slate-950">
                {formatRupiah(item.price_per_day)}
                <span className="text-[11px] font-medium text-slate-600">
                  {" "}
                  / hari
                </span>
              </p>
            </div>

            {isOutOfStock ? (
              <Button variant="secondary" disabled className="min-h-10 px-3.5 text-xs">
                Stok habis
              </Button>
            ) : selectedQuantity === 0 ? (
              <Button
                variant="primary"
                onClick={() => incrementItem(item.id, item.stock)}
                aria-label={`Pilih ${item.name}`}
                className="min-h-10 px-4 text-xs"
              >
                <span>Tambah</span>
                <Plus aria-hidden="true" className="size-3.5 shrink-0" />
              </Button>
            ) : (
              <div
                className="inline-flex items-center rounded-lg border border-slate-900 bg-surface"
                aria-label={`Jumlah unit ${item.name}`}
              >
                <button
                  type="button"
                  onClick={() => decrementItem(item.id, item.stock)}
                  aria-label={`Kurangi jumlah ${item.name}`}
                  className="flex size-10 items-center justify-center rounded-l-lg text-slate-900 transition-colors hover:bg-slate-900 hover:text-white cursor-pointer"
                >
                  <Minus aria-hidden="true" className="size-3.5" />
                </button>
                <span className="min-w-8 text-center text-sm font-bold tabular-nums text-slate-950">
                  {selectedQuantity}
                </span>
                <button
                  type="button"
                  onClick={() => incrementItem(item.id, item.stock)}
                  disabled={selectedQuantity >= item.stock}
                  aria-label={`Tambah jumlah ${item.name}`}
                  className="flex size-10 items-center justify-center rounded-r-lg text-slate-900 transition-colors enabled:hover:bg-slate-900 enabled:hover:text-white disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
                >
                  <Plus aria-hidden="true" className="size-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

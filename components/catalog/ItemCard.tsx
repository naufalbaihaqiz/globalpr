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
    <article className="group flex min-w-0 flex-col rounded-2xl border border-border bg-surface shadow-xs transition-all hover:border-foreground/20 hover:shadow-md">
      <EquipmentPhoto item={item} sample={sample} />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold uppercase tracking-wider text-muted">
            {categoryName ?? "Perlengkapan"}
          </span>
          {isOutOfStock ? (
            <span className="rounded-full border border-danger-border bg-danger-soft px-2.5 py-0.5 font-semibold text-danger">
              Stok habis
            </span>
          ) : (
            <span className="rounded-full border border-success-border bg-success-soft px-2.5 py-0.5 font-semibold text-success">
              Stok: {item.stock} unit
            </span>
          )}
        </div>

        <h3 className="mt-2.5 font-heading text-base font-bold leading-snug text-foreground">
          {item.name}
        </h3>

        {item.description ? (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
            {sample
              ? item.description.replace(/^\[CONTOH\]\s*/, "")
              : item.description}
          </p>
        ) : null}

        <div className="mt-auto pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <div>
              <p className="font-heading text-base font-bold tabular-nums text-foreground">
                {formatRupiah(item.price_per_day)}
                <span className="text-xs font-normal text-muted"> / hari</span>
              </p>
              <p className="text-xs text-muted">Estimasi per unit</p>
            </div>

            {isOutOfStock ? (
              <Button variant="secondary" disabled className="px-4 py-2 text-xs">
                Stok habis
              </Button>
            ) : selectedQuantity === 0 ? (
              <Button
                variant="primary"
                onClick={() => incrementItem(item.id, item.stock)}
                aria-label={`Pilih ${item.name}`}
                className="px-4 py-2 text-xs"
              >
                <Plus aria-hidden="true" className="size-3.5 shrink-0" />
                <span>Pilih</span>
              </Button>
            ) : (
              <div
                className="inline-flex items-center rounded-xl border border-accent bg-accent-soft"
                aria-label={`Jumlah unit ${item.name}`}
              >
                <button
                  type="button"
                  onClick={() => decrementItem(item.id, item.stock)}
                  aria-label={`Kurangi jumlah ${item.name}`}
                  className="flex size-10 items-center justify-center rounded-l-xl text-accent transition-colors hover:bg-accent hover:text-white"
                >
                  <Minus aria-hidden="true" className="size-4" />
                </button>
                <span className="min-w-8 text-center text-sm font-bold tabular-nums text-foreground">
                  {selectedQuantity}
                </span>
                <button
                  type="button"
                  onClick={() => incrementItem(item.id, item.stock)}
                  disabled={selectedQuantity >= item.stock}
                  aria-label={`Tambah jumlah ${item.name}`}
                  className="flex size-10 items-center justify-center rounded-r-xl text-accent transition-colors enabled:hover:bg-accent enabled:hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <Plus aria-hidden="true" className="size-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

"use client";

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
    <article className="flex min-w-0 flex-col">
      <EquipmentPhoto item={item} sample={sample} />
      <div className="flex flex-1 flex-col pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
          <span className="uppercase tracking-wider">
            {categoryName ?? "Perlengkapan"}
          </span>
          <span>
            {isOutOfStock ? "Stok habis" : `Stok: ${item.stock} unit`}
          </span>
        </div>

        <h3 className="mt-2 font-heading text-lg font-bold leading-snug text-foreground">
          {item.name}
        </h3>

        {item.description ? (
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {sample ? item.description.replace(/^\[CONTOH\]\s*/, "") : item.description}
          </p>
        ) : null}

        <div className="mt-auto pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-base font-semibold tabular-nums text-foreground">
                {formatRupiah(item.price_per_day)}
                <span className="text-sm font-normal text-muted">
                  {" "}/ hari
                </span>
              </p>
              <p className="text-sm text-muted">Per unit</p>
            </div>

            {isOutOfStock ? (
              <Button variant="secondary" disabled>
                Stok habis
              </Button>
            ) : selectedQuantity === 0 ? (
              <Button
                variant="primary"
                onClick={() => incrementItem(item.id, item.stock)}
                aria-label={`Pilih ${item.name}`}
              >
                Pilih
              </Button>
            ) : (
              <div
                className="inline-flex items-center border border-foreground"
                aria-label={`Jumlah unit ${item.name}`}
              >
                <button
                  type="button"
                  onClick={() => decrementItem(item.id, item.stock)}
                  aria-label={`Kurangi jumlah ${item.name}`}
                  className="flex size-11 items-center justify-center text-sm font-medium text-foreground hover:bg-foreground hover:text-background"
                >
                  −
                </button>
                <span className="min-w-8 text-center text-sm font-medium text-[#111111]">
                  {selectedQuantity}
                </span>
                <button
                  type="button"
                  onClick={() => incrementItem(item.id, item.stock)}
                  disabled={selectedQuantity >= item.stock}
                  aria-label={`Tambah jumlah ${item.name}`}
                  className="flex size-11 items-center justify-center text-sm font-medium text-foreground enabled:hover:bg-foreground enabled:hover:text-background disabled:cursor-not-allowed disabled:text-muted"
                >
                  +
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

"use client";

import Image from "next/image";
import { useState } from "react";
import { useBooking } from "@/components/booking/BookingProvider";
import { Button } from "@/components/ui/Button";
import { formatRupiah } from "@/lib/config";
import { clampQuantityToStock } from "@/lib/pricing";
import { getItemImagePublicUrl } from "@/lib/supabase/storage";
import type { Item } from "@/lib/types";

interface ItemCardProps {
  item: Item;
  categoryName: string | null;
}

export function ItemCard({ item, categoryName }: ItemCardProps) {
  const { quantities, incrementItem, decrementItem } = useBooking();
  const rawSelected = quantities[item.id] ?? 0;
  const selectedQuantity = clampQuantityToStock(rawSelected, item.stock);
  const isOutOfStock = item.stock <= 0;
  const imageUrl = getItemImagePublicUrl(item.image_path);
  const [failedImage, setFailedImage] = useState<string | null>(null);

  return (
    <article className="flex min-w-0 flex-col rounded-xl border border-border bg-background">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-xl border-b border-border bg-background">
        {imageUrl && failedImage !== imageUrl ? (
          <Image
            src={imageUrl}
            alt={item.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
            onError={() => setFailedImage(imageUrl)}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-4 text-center">
            <svg
              width="64"
              height="64"
              viewBox="0 0 36 36"
              fill="none"
              aria-hidden="true"
              className="text-[#555555]"
            >
              <rect
                x="4"
                y="8"
                width="28"
                height="20"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <circle
                cx="18"
                cy="18"
                r="5.5"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <line
                x1="12"
                y1="8"
                x2="14"
                y2="5"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <line
                x1="24"
                y1="8"
                x2="22"
                y2="5"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
            <span className="text-sm text-muted">Foto belum tersedia</span>
          </div>
        )}

        {isOutOfStock ? (
          <span className="absolute left-3 top-3 rounded-full border border-foreground bg-background px-2.5 py-1 text-xs font-medium text-foreground">
            Stok habis
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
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
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#555555]">
            {item.description}
          </p>
        ) : null}

        <div className="mt-auto pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <div>
              <p className="font-heading text-base font-semibold text-[#111111]">
                {formatRupiah(item.price_per_day)}
                <span className="text-sm font-normal text-muted">
                  /hari
                </span>
              </p>
              <p className="text-sm text-muted">Estimasi per unit</p>
            </div>

            {isOutOfStock ? (
              <Button variant="secondary" disabled className="min-h-11 rounded-lg">
                Stok habis
              </Button>
            ) : selectedQuantity === 0 ? (
              <Button
                variant="primary"
                onClick={() => incrementItem(item.id, item.stock)}
                className="min-h-11 rounded-lg"
              >
                Pilih
              </Button>
            ) : (
              <div
                className="inline-flex items-center rounded-lg border border-foreground"
                aria-label={`Jumlah unit ${item.name}`}
              >
                <button
                  type="button"
                  onClick={() => decrementItem(item.id, item.stock)}
                  aria-label={`Kurangi jumlah ${item.name}`}
                  className="flex size-11 items-center justify-center rounded-l-md text-sm font-medium text-foreground hover:bg-foreground hover:text-background"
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
                  className="flex size-11 items-center justify-center rounded-r-md text-sm font-medium text-foreground enabled:hover:bg-foreground enabled:hover:text-background disabled:cursor-not-allowed disabled:text-muted"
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

"use client";

import Image from "next/image";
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

  return (
    <article className="flex flex-col border border-[#E5E5E5] bg-[#FFFFFF]">
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#E5E5E5] bg-[#FFFFFF]">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={item.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center">
            <svg
              width="36"
              height="36"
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
            <span className="text-xs text-[#555555]">Foto belum tersedia</span>
          </div>
        )}

        {isOutOfStock ? (
          <span className="absolute left-3 top-3 border border-[#111111] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#111111]">
            Stok habis
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#555555]">
          <span className="uppercase tracking-wider">
            {categoryName ?? "Perlengkapan"}
          </span>
          <span>
            {isOutOfStock ? "Stok habis" : `Stok: ${item.stock} unit`}
          </span>
        </div>

        <h3 className="mt-2 font-heading text-base font-semibold leading-snug text-[#111111]">
          {item.name}
        </h3>

        {item.description ? (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#555555]">
            {item.description}
          </p>
        ) : null}

        <div className="mt-auto pt-5">
          <div className="flex items-baseline justify-between gap-2 border-t border-[#E5E5E5] pt-4">
            <div>
              <p className="font-heading text-base font-semibold text-[#111111]">
                {formatRupiah(item.price_per_day)}
                <span className="text-xs font-normal text-[#555555]">
                  /hari
                </span>
              </p>
              <p className="text-[11px] text-[#555555]">Estimasi per unit</p>
            </div>

            {isOutOfStock ? (
              <Button variant="secondary" disabled className="px-3.5 py-2 text-xs">
                Stok habis
              </Button>
            ) : selectedQuantity === 0 ? (
              <Button
                variant="primary"
                onClick={() => incrementItem(item.id, item.stock)}
                className="px-4 py-2 text-xs"
              >
                Pilih
              </Button>
            ) : (
              <div
                className="inline-flex items-center border border-[#111111]"
                aria-label={`Jumlah unit ${item.name}`}
              >
                <button
                  type="button"
                  onClick={() => decrementItem(item.id, item.stock)}
                  aria-label={`Kurangi jumlah ${item.name}`}
                  className="flex h-9 w-9 items-center justify-center text-sm font-medium text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#FFFFFF]"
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
                  className="flex h-9 w-9 items-center justify-center text-sm font-medium text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#FFFFFF] disabled:cursor-not-allowed disabled:opacity-30"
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

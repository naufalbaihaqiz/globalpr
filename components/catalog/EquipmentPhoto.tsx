"use client";

import Image from "next/image";
import { useState } from "react";
import { getItemImagePublicUrl } from "@/lib/supabase/storage";
import type { Item } from "@/lib/types";

const EXAMPLE_PHOTOS: Record<string, string> = {
  "sample-item-a7iv": "/editorial/camera-a.webp",
  "sample-item-r6ii": "/editorial/camera-b.webp",
  "sample-item-2470gm2": "/editorial/lens.webp",
  "sample-item-ad600pro": "/editorial/strobe.webp",
};

export function EquipmentPhoto({
  item,
  sample = false,
  compact = false,
}: {
  item: Item;
  sample?: boolean;
  compact?: boolean;
}) {
  const illustration = sample ? EXAMPLE_PHOTOS[item.id] : undefined;
  const source = getItemImagePublicUrl(item.image_path) ?? illustration;
  const [failed, setFailed] = useState<string | null>(null);

  return (
    <div
      className={`relative grid place-items-center overflow-hidden bg-surface-subtle ${
        compact
          ? "aspect-square w-20 shrink-0 rounded-xl border border-border"
          : "aspect-[5/4] w-full rounded-t-2xl border-b border-border"
      }`}
    >
      {source && source !== failed ? (
        <Image
          src={source}
          alt={
            compact
              ? ""
              : source === illustration
                ? `Ilustrasi ${item.name}`
                : item.name
          }
          fill
          sizes={
            compact
              ? "80px"
              : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          }
          className="object-contain p-3 transition-transform duration-300 group-hover:scale-[1.03]"
          onError={() => setFailed(source)}
        />
      ) : (
        <div className="flex flex-col items-center gap-1.5 px-2 text-center text-muted">
          {!compact ? (
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              stroke="currentColor"
              strokeWidth="1.5"
              className="opacity-50"
            >
              <path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h2l1.5-2h6l1.5 2h2A2.5 2.5 0 0 1 21 8.5v9A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5v-9Z" />
              <circle cx="12" cy="13" r="3.5" />
            </svg>
          ) : null}
          <span className="text-xs leading-tight">
            {compact ? "Tanpa foto" : "Foto belum tersedia"}
          </span>
        </div>
      )}
    </div>
  );
}

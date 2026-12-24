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
    <div className={`relative grid place-items-center overflow-hidden bg-background ${compact ? "aspect-square w-20 shrink-0 border border-border" : "aspect-[5/4] w-full border-b border-border"}`}>
      {source && source !== failed ? (
        <Image
          src={source}
          alt={compact ? "" : source === illustration ? `Ilustrasi ${item.name}` : item.name}
          fill
          sizes={compact ? "80px" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
          className="object-contain grayscale"
          onError={() => setFailed(source)}
        />
      ) : (
        <span className="px-1 text-center text-sm leading-tight text-muted">
          {compact ? "Tanpa foto" : "Foto belum tersedia"}
        </span>
      )}
    </div>
  );
}

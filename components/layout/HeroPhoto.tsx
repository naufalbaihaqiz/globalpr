"use client";

import Image from "next/image";
import { useState } from "react";

export function HeroPhoto() {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="relative">
      <div className="relative isolate aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-surface-dark shadow-lg">
        {failed ? (
          <div className="absolute inset-0 grid place-items-center p-6 text-center text-zinc-300">
            <p className="text-sm">Foto ilustrasi belum dapat dimuat.</p>
          </div>
        ) : (
          <Image
            src="/fokus-hero.webp"
            alt="Kamera mirrorless dengan lensa zoom siap pakai di studio"
            fill
            sizes="(min-width: 1152px) 620px, (min-width: 768px) 56vw, 100vw"
            className="object-cover"
            loading="eager"
            fetchPriority="high"
            onError={() => setFailed(true)}
          />
        )}
      </div>
      <figcaption className="mt-2.5 text-right text-xs text-muted">
        Ilustrasi perlengkapan kamera
      </figcaption>
    </figure>
  );
}

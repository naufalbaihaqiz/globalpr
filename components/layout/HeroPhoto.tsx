"use client";

import Image from "next/image";
import { useState } from "react";

export function HeroPhoto() {
  const [failed, setFailed] = useState(false);

  return (
    <figure>
      <div className="relative isolate aspect-[4/3] overflow-hidden bg-foreground text-background">
        {failed ? (
          <div className="absolute inset-0 grid place-items-center p-6 text-center">
            <p className="text-sm">Foto ilustrasi belum dapat dimuat.</p>
          </div>
        ) : (
          <Image
            src="/fokus-hero.webp"
            alt="Kamera mirrorless hitam dengan lensa zoom di atas permukaan gelap"
            fill
            sizes="(min-width: 1152px) 620px, (min-width: 768px) 56vw, 100vw"
            className="object-cover grayscale"
            loading="eager"
            fetchPriority="high"
            onError={() => setFailed(true)}
          />
        )}
      </div>
      <figcaption className="mt-2 text-right text-sm text-muted">
        Ilustrasi kamera
      </figcaption>
    </figure>
  );
}

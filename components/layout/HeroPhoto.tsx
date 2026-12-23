"use client";

import Image from "next/image";
import { useState } from "react";

export function HeroPhoto() {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="relative isolate aspect-[4/3] overflow-hidden rounded-2xl bg-foreground text-background">
      {failed ? (
        <div className="absolute inset-0 grid content-center justify-items-center gap-3 p-6 text-center">
          <svg aria-hidden="true" viewBox="0 0 48 48" fill="none" className="size-12" stroke="currentColor" strokeWidth="1.5">
            <path d="M6 15h9l4-5h10l4 5h9v24H6z" />
            <circle cx="24" cy="27" r="7" />
          </svg>
          <p className="text-sm">Foto ilustrasi belum dapat dimuat.</p>
        </div>
      ) : (
        <Image
          src="/fokus-hero.webp"
          alt="Kamera mirrorless hitam dengan lensa zoom di atas permukaan gelap"
          fill
          sizes="(min-width: 1152px) 552px, (min-width: 1024px) 50vw, 100vw"
          className="object-cover"
          loading="eager"
          fetchPriority="high"
          onError={() => setFailed(true)}
        />
      )}
      <figcaption className="absolute bottom-3 right-3 rounded-full border border-background bg-foreground px-3 py-1 text-xs font-medium sm:bottom-5 sm:right-5">
        Ilustrasi kamera
      </figcaption>
    </figure>
  );
}

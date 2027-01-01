import { Aperture } from "lucide-react";

interface CameraBrand {
  name: string;
  wordmarkClass: string;
  tagline: string;
}

const CAMERA_BRANDS: CameraBrand[] = [
  {
    name: "SONY",
    wordmarkClass: "tracking-[0.22em] font-bold",
    tagline: "Alpha",
  },
  {
    name: "Canon",
    wordmarkClass: "tracking-[-0.03em] font-extrabold",
    tagline: "EOS",
  },
  {
    name: "Nikon",
    wordmarkClass: "tracking-[-0.01em] font-bold italic",
    tagline: "Z Series",
  },
  {
    name: "FUJIFILM",
    wordmarkClass: "tracking-[0.16em] font-bold",
    tagline: "X / GFX",
  },
  {
    name: "SIGMA",
    wordmarkClass: "tracking-[0.2em] font-semibold",
    tagline: "Art",
  },
  {
    name: "TAMRON",
    wordmarkClass: "tracking-[0.14em] font-bold",
    tagline: "Optics",
  },
  {
    name: "Godox",
    wordmarkClass: "tracking-[0.02em] font-bold",
    tagline: "Lighting",
  },
  {
    name: "Aputure",
    wordmarkClass: "tracking-[0.06em] font-semibold",
    tagline: "Cinema",
  },
  {
    name: "DJI",
    wordmarkClass: "tracking-[0.18em] font-extrabold italic",
    tagline: "Gimbal",
  },
  {
    name: "RØDE",
    wordmarkClass: "tracking-[0.16em] font-bold",
    tagline: "Audio",
  },
  {
    name: "SENNHEISER",
    wordmarkClass: "tracking-[0.14em] font-semibold",
    tagline: "Pro Sound",
  },
  {
    name: "Manfrotto",
    wordmarkClass: "tracking-[0.02em] font-bold",
    tagline: "Support",
  },
];

function BrandRow({ ariaHidden = false }: { ariaHidden?: boolean }) {
  return (
    <div
      aria-hidden={ariaHidden || undefined}
      className="flex shrink-0 items-center gap-10 pr-10 sm:gap-14 sm:pr-14"
    >
      {CAMERA_BRANDS.map((brand) => (
        <div
          key={brand.name}
          className="group inline-flex items-center gap-2.5 select-none"
        >
          <span
            aria-hidden="true"
            className="flex size-7 items-center justify-center rounded-full border border-border/90 bg-background text-slate-400 transition-colors group-hover:border-slate-800 group-hover:text-slate-900"
          >
            <Aperture className="size-3.5" />
          </span>
          <div className="flex items-baseline gap-1.5">
            <span
              className={`font-heading text-base text-slate-600 transition-colors group-hover:text-slate-950 sm:text-lg ${brand.wordmarkClass}`}
            >
              {brand.name}
            </span>
            <span className="text-[10px] font-medium uppercase tracking-widest text-slate-400">
              {brand.tagline}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function BrandMarquee() {
  return (
    <section
      aria-label="Merek kamera dan perlengkapan yang tersedia"
      className="border-b border-border/80 bg-surface py-6 sm:py-7"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <p className="mb-4 text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
          Ekosistem Kamera, Lensa, Lighting &amp; Audio
        </p>
      </div>

      <div className="brand-marquee relative overflow-hidden">
        {/* Soft left & right edge fade masks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-surface to-transparent sm:w-24"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-surface to-transparent sm:w-24"
        />

        <div className="brand-marquee-track">
          <BrandRow />
          <BrandRow ariaHidden />
        </div>
      </div>
    </section>
  );
}

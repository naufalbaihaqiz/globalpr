import { ArrowUpRight, Clock, MapPin, MessageCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { SITE_CONFIG } from "@/lib/config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function SiteFooter() {
  const contactWhatsAppUrl = buildWhatsAppUrl(
    `Halo admin ${SITE_CONFIG.name}, saya ingin menanyakan ketersediaan sewa perlengkapan kamera.`,
  );

  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-200">
      <Container className="py-14 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-center rounded-xl bg-white px-3.5 py-2 shadow-xs"
            >
              <Image
                src="/logo-fokus-rental.png"
                alt={SITE_CONFIG.name}
                width={558}
                height={182}
                className="h-8 w-auto"
              />
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-slate-400">
              {SITE_CONFIG.tagline}. {SITE_CONFIG.pickupPolicy}
            </p>
          </div>

          <div className="space-y-3">
            <p className="font-heading text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
              Lokasi &amp; Jam Buka
            </p>
            <p className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-200">
              <MapPin
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-slate-400"
              />
              <span>{SITE_CONFIG.storeAddress}</span>
            </p>
            <p className="flex items-center gap-2.5 text-sm text-slate-200">
              <Clock
                aria-hidden="true"
                className="size-4 shrink-0 text-slate-400"
              />
              <span>{SITE_CONFIG.openingHours}</span>
            </p>
            <a
              href={SITE_CONFIG.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white underline-offset-4 hover:underline"
            >
              <span>Buka di Google Maps</span>
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </a>
          </div>

          <div className="space-y-3.5">
            <p className="font-heading text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
              Kontak Admin
            </p>
            <p className="text-sm leading-relaxed text-slate-400">
              Konfirmasi ketersediaan tanggal, syarat sewa, dan jadwal ambil
              atau antar langsung bersama admin kami
            </p>
            <a
              href={contactWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-success px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-success-hover"
            >
              <MessageCircle aria-hidden="true" className="size-4 shrink-0" />
              <span>Chat Admin via WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-slate-800/80 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {SITE_CONFIG.name} — {SITE_CONFIG.locationShort}
          </p>
          <div className="flex items-center gap-6">
            <Link
              href="/"
              className="transition-colors hover:text-white"
            >
              Beranda
            </Link>
            <Link
              href="/katalog"
              className="transition-colors hover:text-white"
            >
              Katalog
            </Link>
            <Link
              href="/booking"
              className="transition-colors hover:text-white"
            >
              Booking
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}

import { Clock, MapPin, MessageCircle } from "lucide-react";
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
    <footer className="border-t border-border bg-surface text-foreground">
      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-4">
            <Link href="/" className="inline-block">
              <Image
                src="/logo-fokus-rental.png"
                alt={SITE_CONFIG.name}
                width={558}
                height={182}
                className="h-9 w-auto"
              />
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-muted">
              {SITE_CONFIG.tagline}. {SITE_CONFIG.pickupPolicy}.
            </p>
          </div>

          <div className="space-y-2.5">
            <p className="font-heading text-xs font-semibold uppercase tracking-widest text-accent">
              Lokasi &amp; Jam Buka
            </p>
            <p className="flex items-start gap-2 text-sm leading-relaxed text-muted">
              <MapPin
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-accent"
              />
              <span>{SITE_CONFIG.storeAddress}</span>
            </p>
            <p className="flex items-center gap-2 text-sm text-muted">
              <Clock
                aria-hidden="true"
                className="size-4 shrink-0 text-accent"
              />
              <span>{SITE_CONFIG.openingHours}</span>
            </p>
          </div>

          <div className="space-y-3">
            <p className="font-heading text-xs font-semibold uppercase tracking-widest text-accent">
              Kontak Admin
            </p>
            <p className="text-sm leading-relaxed text-muted">
              Konfirmasi ketersediaan tanggal, syarat sewa, dan jam ambil
              langsung bersama admin kami.
            </p>
            <a
              href={contactWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-success px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-success-hover"
            >
              <MessageCircle aria-hidden="true" className="size-4 shrink-0" />
              <span>Chat Admin via WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {SITE_CONFIG.name} — {SITE_CONFIG.locationShort}
          </p>
          <div className="flex items-center gap-5">
            <Link href="/katalog" className="hover:text-accent">
              Katalog
            </Link>
            <Link href="/booking" className="hover:text-accent">
              Booking
            </Link>
            <Link href="/admin/login" className="hover:text-accent">
              Login Admin
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}

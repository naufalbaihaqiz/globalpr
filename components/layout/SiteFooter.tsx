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
    <footer className="border-t border-surface-dark bg-surface-dark text-white">
      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-4">
            <Link href="/" className="inline-block">
              <Image
                src="/logo-fokus-rental-white.png"
                alt={SITE_CONFIG.name}
                width={558}
                height={182}
                className="h-9 w-auto"
              />
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-zinc-400">
              {SITE_CONFIG.tagline}. {SITE_CONFIG.pickupPolicy}.
            </p>
          </div>

          <div className="space-y-2.5">
            <p className="font-heading text-xs font-semibold uppercase tracking-widest text-zinc-300">
              Lokasi &amp; Jam Buka
            </p>
            <p className="text-sm leading-relaxed text-zinc-400">
              {SITE_CONFIG.storeAddress}
            </p>
            <p className="text-sm text-zinc-400">{SITE_CONFIG.openingHours}</p>
          </div>

          <div className="space-y-3">
            <p className="font-heading text-xs font-semibold uppercase tracking-widest text-zinc-300">
              Kontak Admin
            </p>
            <p className="text-sm leading-relaxed text-zinc-400">
              Konfirmasi ketersediaan tanggal, syarat sewa, dan jam ambil
              langsung bersama admin kami.
            </p>
            <a
              href={contactWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-success px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-success-hover"
            >
              Chat Admin via WhatsApp
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-zinc-800 pt-6 text-xs text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {SITE_CONFIG.name} — {SITE_CONFIG.locationShort}
          </p>
          <div className="flex items-center gap-5">
            <Link href="/katalog" className="hover:text-white">
              Katalog
            </Link>
            <Link href="/booking" className="hover:text-white">
              Booking
            </Link>
            <Link href="/admin/login" className="hover:text-white">
              Login Admin
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}

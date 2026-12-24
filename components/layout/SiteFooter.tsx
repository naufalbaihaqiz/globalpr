import { Container } from "@/components/ui/Container";
import { SITE_CONFIG } from "@/lib/config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function SiteFooter() {
  const contactWhatsAppUrl = buildWhatsAppUrl(
    "Halo admin Fokus Photo Rental, saya ingin menanyakan ketersediaan sewa perlengkapan kamera.",
  );

  return (
    <footer className="border-t border-border bg-background">
      <Container className="py-12 sm:py-14">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-2">
            <p className="font-heading text-base font-bold text-foreground">
              {SITE_CONFIG.name}
            </p>
            <p className="text-sm leading-relaxed text-muted">
              {SITE_CONFIG.tagline}. {SITE_CONFIG.pickupPolicy}.
            </p>
          </div>

          <div className="space-y-2">
            <p className="font-heading text-xs font-semibold uppercase tracking-widest text-foreground">
              Lokasi &amp; Jam Buka
            </p>
            <p className="text-sm leading-relaxed text-muted">
              {SITE_CONFIG.storeAddress}
            </p>
            <p className="text-sm text-muted">{SITE_CONFIG.openingHours}</p>
          </div>

          <div className="space-y-2">
            <p className="font-heading text-xs font-semibold uppercase tracking-widest text-foreground">
              Kontak Admin
            </p>
            <p className="text-sm leading-relaxed text-muted">
              Konfirmasi ketersediaan tanggal, syarat sewa, dan jam ambil
              langsung bersama admin.
            </p>
            <a
              href={contactWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center text-sm font-semibold text-foreground underline underline-offset-4 hover:text-muted"
            >
              Chat Admin via WhatsApp
            </a>
          </div>
        </div>

        <div className="mt-10 border-t border-border pt-6 text-xs text-muted">
          © {SITE_CONFIG.name} — {SITE_CONFIG.locationShort}
        </div>
      </Container>
    </footer>
  );
}

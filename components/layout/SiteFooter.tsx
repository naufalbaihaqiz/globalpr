import { Container } from "@/components/ui/Container";
import { SITE_CONFIG } from "@/lib/config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function SiteFooter() {
  const contactWhatsAppUrl = buildWhatsAppUrl(
    "Halo admin Fokus Photo Rental, saya ingin menanyakan ketersediaan sewa perlengkapan kamera.",
  );

  return (
    <footer className="bg-foreground text-background">
      <Container className="pb-6 pt-10 sm:pt-14">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_auto]">
          <div className="space-y-2">
            <p className="max-w-[12ch] font-heading text-2xl font-bold uppercase leading-tight sm:text-3xl">
              {SITE_CONFIG.name}
            </p>
            <p className="text-sm text-border">Rental kamera · {SITE_CONFIG.locationShort}</p>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold uppercase tracking-widest">
              Lokasi &amp; Jam Buka
            </p>
            <p className="text-sm leading-relaxed text-border">
              {SITE_CONFIG.storeAddress}
            </p>
            <p className="text-sm text-border">{SITE_CONFIG.openingHours}</p>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold uppercase tracking-widest">
              Kontak Admin
            </p>
            <a
              href={contactWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4 hover:text-border focus-visible:ring-2 focus-visible:ring-background"
            >
              Chat Admin via WhatsApp
            </a>
          </div>
        </div>

        <div className="mt-8 border-t border-muted pt-5 text-sm text-border">
          © {SITE_CONFIG.name}
        </div>
      </Container>
    </footer>
  );
}

import { Container } from "@/components/ui/Container";
import { SITE_CONFIG } from "@/lib/config";

export function SiteFooter() {
  return (
    <footer className="border-t border-[#E5E5E5] bg-[#FFFFFF]">
      <Container className="py-10 sm:py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-2">
            <p className="font-heading text-sm font-semibold text-[#111111]">
              {SITE_CONFIG.name}
            </p>
            <p className="text-sm leading-relaxed text-[#555555]">
              {SITE_CONFIG.tagline}. {SITE_CONFIG.pickupPolicy}.
            </p>
          </div>

          <div className="space-y-2">
            <p className="font-heading text-xs font-semibold uppercase tracking-wider text-[#111111]">
              Lokasi &amp; Jam Buka
            </p>
            <p className="text-sm leading-relaxed text-[#555555]">
              {SITE_CONFIG.storeAddress}
            </p>
            <p className="text-sm text-[#555555]">{SITE_CONFIG.openingHours}</p>
          </div>

          <div className="space-y-2">
            <p className="font-heading text-xs font-semibold uppercase tracking-wider text-[#111111]">
              Kontak Admin
            </p>
            <p className="text-sm text-[#555555]">
              WhatsApp: {SITE_CONFIG.whatsappNumber}
            </p>
            <p className="text-xs text-[#555555]">
              {SITE_CONFIG.promoLabel}
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-[#E5E5E5] pt-6 text-xs text-[#555555]">
          © {SITE_CONFIG.name} — {SITE_CONFIG.locationShort}
        </div>
      </Container>
    </footer>
  );
}

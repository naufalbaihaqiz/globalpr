import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { SITE_CONFIG } from "@/lib/config";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/katalog", label: "Katalog" },
  { href: "/booking", label: "Booking" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E5E5] bg-[#FFFFFF]">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 text-[#111111]"
        >
          <Image
            src="/logo-placeholder.svg"
            alt={`Logo ${SITE_CONFIG.name}`}
            width={28}
            height={28}
            priority
          />
          <span className="truncate font-heading text-sm font-semibold tracking-tight sm:text-base">
            {SITE_CONFIG.name}
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="flex items-center gap-4 sm:gap-6">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm text-[#555555] transition-colors hover:text-[#111111]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </Container>
    </header>
  );
}

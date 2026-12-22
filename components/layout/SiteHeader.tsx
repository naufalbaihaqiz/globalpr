"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useBooking } from "@/components/booking/BookingProvider";
import { Container } from "@/components/ui/Container";
import { SITE_CONFIG } from "@/lib/config";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/katalog", label: "Katalog" },
  { href: "/booking", label: "Booking" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const { totalSelectedUnits } = useBooking();

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E5E5] bg-[#FFFFFF]">
      <Container className="flex h-16 items-center justify-between gap-3">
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

        <nav
          aria-label="Navigasi utama"
          className="flex shrink-0 items-center gap-4 sm:gap-6"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 text-sm transition-colors ${
                  isActive
                    ? "font-medium text-[#111111]"
                    : "text-[#555555] hover:text-[#111111]"
                }`}
              >
                <span>{item.label}</span>
                {item.href === "/booking" && totalSelectedUnits > 0 ? (
                  <span className="inline-flex min-w-5 items-center justify-center bg-[#111111] px-1.5 py-0.5 text-[11px] font-medium leading-none text-[#FFFFFF]">
                    {totalSelectedUnits}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      </Container>
    </header>
  );
}

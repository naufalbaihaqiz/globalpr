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
      <Container className="flex min-h-16 items-center justify-between gap-1 sm:min-h-[4.5rem] sm:gap-3">
        <Link
          href="/"
          aria-label={`${SITE_CONFIG.name} — Beranda`}
          className="flex min-h-11 items-center gap-2 rounded-md text-foreground"
        >
          <Image
            src="/logo-placeholder.svg"
            alt=""
            width={28}
            height={28}
            className="shrink-0"
          />
          <span className="font-heading text-sm font-bold tracking-tight sm:text-base">
            <span className="sm:hidden">Fokus</span>
            <span className="hidden sm:inline">{SITE_CONFIG.name}</span>
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="flex shrink-0 items-center gap-0.5 sm:gap-2"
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
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-md px-1.5 text-sm sm:gap-2 sm:px-3 ${
                  item.href === "/booking"
                    ? "bg-foreground font-semibold text-background hover:bg-muted"
                    : isActive
                      ? "font-semibold text-foreground underline decoration-1 underline-offset-4"
                      : "text-muted hover:text-foreground"
                }`}
              >
                <span>{item.label}</span>
                {item.href === "/booking" && totalSelectedUnits > 0 ? (
                  <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-background px-1 py-0.5 text-xs font-semibold leading-none text-foreground">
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

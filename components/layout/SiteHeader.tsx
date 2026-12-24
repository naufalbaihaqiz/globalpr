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
  { href: "/admin/login", label: "Login" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const { totalSelectedUnits } = useBooking();

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background">
      <Container className="grid grid-cols-1 sm:min-h-[4.5rem] sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-6">
        <Link
          href="/"
          aria-label={`${SITE_CONFIG.name} — Beranda`}
          className="flex min-h-14 w-fit items-center gap-2.5 text-foreground"
        >
          <Image
            src="/logo-placeholder.svg"
            alt=""
            width={26}
            height={26}
            className="size-6 shrink-0 sm:size-7"
          />
          <span className="font-heading text-sm font-bold uppercase tracking-tight sm:text-base">
            {SITE_CONFIG.name}
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="grid grid-cols-4 border-t border-border sm:flex sm:items-center sm:gap-6 sm:border-0"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);

            const isBooking = item.href === "/booking";

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                aria-label={isBooking && totalSelectedUnits > 0 ? `Booking, ${totalSelectedUnits} unit dipilih` : undefined}
                className={`flex min-h-11 min-w-0 flex-wrap content-center items-center justify-center gap-x-1 border-b px-0.5 text-sm sm:min-w-11 ${
                  isActive
                    ? "border-foreground font-semibold text-foreground"
                    : "border-transparent text-muted hover:border-border hover:text-foreground"
                }`}
              >
                <span>{item.label}</span>
                {isBooking && totalSelectedUnits > 0 ? (
                  <span aria-hidden="true" className="text-xs tabular-nums text-muted">
                    {totalSelectedUnits > 99 ? "99+" : totalSelectedUnits}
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

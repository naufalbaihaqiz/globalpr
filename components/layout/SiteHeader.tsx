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
      <Container className="flex min-h-16 items-center justify-between gap-2 sm:min-h-[4.5rem] sm:gap-4">
        <Link
          href="/"
          aria-label={`${SITE_CONFIG.name} — Beranda`}
          className="flex min-h-11 min-w-0 items-center gap-1.5 rounded-md text-foreground sm:gap-2.5"
        >
          <Image
            src="/logo-placeholder.svg"
            alt=""
            width={26}
            height={26}
            className="size-6 shrink-0 sm:size-7"
          />
          <span className="truncate font-heading text-xs font-bold tracking-tight sm:text-base">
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
                : item.href === "/admin/login"
                  ? pathname.startsWith("/admin")
                  : pathname.startsWith(item.href);

            const isBooking = item.href === "/booking";
            const isLogin = item.href === "/admin/login";

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex min-h-11 items-center justify-center gap-1 rounded-lg px-2 text-xs transition-colors sm:min-w-11 sm:gap-2 sm:px-3 sm:text-sm ${
                  isBooking
                    ? "bg-foreground font-semibold text-background hover:bg-muted"
                    : isLogin
                      ? isActive
                        ? "border border-foreground font-semibold text-foreground"
                        : "border border-border font-medium text-foreground hover:border-foreground"
                      : isActive
                        ? "font-semibold text-foreground underline decoration-1 underline-offset-4"
                        : "text-muted hover:text-foreground"
                }`}
              >
                <span>{item.label}</span>
                {isBooking && totalSelectedUnits > 0 ? (
                  <span className="inline-flex min-w-4 items-center justify-center rounded-full bg-background px-1 py-0.5 text-[11px] font-semibold leading-none text-foreground sm:min-w-5 sm:text-xs">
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

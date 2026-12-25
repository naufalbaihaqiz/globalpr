"use client";

import { LogIn, ShoppingBag } from "lucide-react";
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
    <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-sm">
      <Container className="grid grid-cols-1 sm:min-h-[4.75rem] sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-6">
        <div className="flex min-h-14 items-center justify-between py-2 sm:py-0">
          <Link
            href="/"
            aria-label={`${SITE_CONFIG.name} — Beranda`}
            className="inline-flex items-center rounded-lg focus-visible:outline-offset-4"
          >
            <Image
              src="/logo-fokus-rental.png"
              alt={SITE_CONFIG.name}
              width={558}
              height={182}
              priority
              className="h-8 w-auto sm:h-10"
            />
          </Link>
        </div>

        <nav
          aria-label="Navigasi utama"
          className="grid grid-cols-4 border-t border-border sm:flex sm:items-center sm:gap-2 sm:border-0"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : item.href === "/admin/login"
                  ? pathname.startsWith("/admin")
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

            const isBooking = item.href === "/booking";
            const isLogin = item.href === "/admin/login";

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                aria-label={
                  isBooking && totalSelectedUnits > 0
                    ? `Booking, ${totalSelectedUnits} unit dipilih`
                    : undefined
                }
                className={`flex min-h-11 min-w-0 items-center justify-center gap-1.5 px-2 text-sm font-medium transition-colors sm:rounded-xl sm:px-3.5 ${
                  isBooking
                    ? "font-semibold text-accent sm:bg-accent sm:text-white sm:hover:bg-accent-hover"
                    : isLogin
                      ? isActive
                        ? "border-b-2 border-accent font-semibold text-accent sm:border sm:border-accent sm:bg-accent-soft"
                        : "text-muted hover:text-foreground sm:border sm:border-border sm:bg-surface sm:text-foreground sm:hover:border-foreground/40"
                      : isActive
                        ? "border-b-2 border-accent font-semibold text-accent sm:border-b-0 sm:bg-accent-soft"
                        : "text-muted hover:text-foreground sm:hover:bg-surface-subtle"
                }`}
              >
                {isBooking ? (
                  <ShoppingBag
                    aria-hidden="true"
                    className="hidden size-4 shrink-0 sm:block"
                  />
                ) : isLogin ? (
                  <LogIn
                    aria-hidden="true"
                    className="hidden size-4 shrink-0 sm:block"
                  />
                ) : null}
                <span className="truncate">{item.label}</span>
                {isBooking && totalSelectedUnits > 0 ? (
                  <span
                    aria-hidden="true"
                    className="inline-flex min-w-5 items-center justify-center rounded-full bg-accent px-1.5 py-0.5 text-[11px] font-bold leading-none text-white tabular-nums sm:bg-white sm:text-accent"
                  >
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

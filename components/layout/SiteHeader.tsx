"use client";

import { Search, ShoppingBag } from "lucide-react";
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
    <header className="sticky top-0 z-30 border-b border-border/80 bg-surface/95 backdrop-blur-md">
      <Container>
        {/* Top Row: Logo (Left) — Centered Showroom Nav (Desktop) — Icon Actions (Right) */}
        <div className="flex min-h-16 items-center justify-between gap-4 md:min-h-[4.75rem]">
          <Link
            href="/"
            aria-label={`${SITE_CONFIG.name} — Beranda`}
            className="inline-flex shrink-0 items-center rounded-lg focus-visible:outline-offset-4"
          >
            <Image
              src="/logo-fokus-rental.png"
              alt={SITE_CONFIG.name}
              width={558}
              height={182}
              priority
              className="h-8 w-auto sm:h-9"
            />
          </Link>

          {/* Desktop Centered Minimalist Nav */}
          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-8 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative flex min-h-11 items-center text-sm font-medium tracking-wide transition-colors ${
                    isActive
                      ? "font-semibold text-slate-950"
                      : "text-slate-600 hover:text-slate-950"
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-slate-900"
                    />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          {/* Right Icon Actions (Search + Booking Bag) */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/katalog"
              aria-label="Cari di katalog"
              className="inline-flex size-10 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-surface-subtle hover:text-slate-950"
            >
              <Search aria-hidden="true" className="size-[18px]" />
            </Link>

            <Link
              href="/booking"
              aria-label={
                totalSelectedUnits > 0
                  ? `Booking, ${totalSelectedUnits} unit dipilih`
                  : "Buka daftar booking"
              }
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-surface px-3 py-1.5 text-sm font-semibold text-slate-950 transition-colors hover:border-slate-800 hover:bg-slate-900 hover:text-white"
            >
              <ShoppingBag aria-hidden="true" className="size-[17px] shrink-0" />
              <span className="hidden sm:inline">Booking</span>
              {totalSelectedUnits > 0 ? (
                <span
                  aria-hidden="true"
                  className="inline-flex min-w-5 items-center justify-center rounded-md bg-slate-900 px-1.5 py-0.5 text-[11px] font-bold leading-none text-white tabular-nums"
                >
                  {totalSelectedUnits > 99 ? "99+" : totalSelectedUnits}
                </span>
              ) : null}
            </Link>
          </div>
        </div>

        {/* Mobile 3-Column Sub-Nav (< md) */}
        <nav
          aria-label="Navigasi mobile"
          className="grid grid-cols-3 border-t border-border/70 md:hidden"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`relative flex min-h-11 items-center justify-center gap-1.5 px-2 text-xs font-medium tracking-wide transition-colors ${
                  isActive
                    ? "font-semibold text-slate-950"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                <span>{item.label}</span>
                {isActive ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-4 bottom-0 h-[2px] rounded-full bg-slate-900"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>
      </Container>
    </header>
  );
}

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
    <header className="sticky top-0 z-30 border-b border-border/80 bg-surface/92 backdrop-blur-md">
      <Container>
        <div className="flex min-h-16 items-center justify-between gap-4 md:min-h-[4.75rem]">
          {/* Left: Official Logo */}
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

          {/* Center: Webflow-style Floating Capsule Navigation (Desktop) */}
          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-1 rounded-full border border-border/80 bg-background/85 p-1 md:flex"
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
                  className={`inline-flex min-h-9 items-center rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-slate-900 font-semibold text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-950"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Search Icon + Rounded Capsule Booking CTA */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/katalog"
              aria-label="Cari di katalog"
              className="inline-flex size-10 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-surface-subtle hover:text-slate-950"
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
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-slate-900 bg-slate-900 px-4 py-1.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-slate-950"
            >
              <ShoppingBag aria-hidden="true" className="size-4 shrink-0" />
              <span className="hidden sm:inline">Booking</span>
              {totalSelectedUnits > 0 ? (
                <span
                  aria-hidden="true"
                  className="inline-flex min-w-5 items-center justify-center rounded-full bg-white px-1.5 py-0.5 text-[11px] font-bold leading-none text-slate-950 tabular-nums"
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
          className="grid grid-cols-3 gap-1 border-t border-border/70 py-1.5 md:hidden"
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
                className={`flex min-h-10 items-center justify-center rounded-full px-2 text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-slate-900 font-semibold text-white"
                    : "text-slate-600 hover:bg-surface-subtle hover:text-slate-950"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </Container>
    </header>
  );
}

import type { Metadata } from "next";
import { Inter, Montserrat } from "next/font/google";
import { BookingProvider } from "@/components/booking/BookingProvider";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SITE_CONFIG } from "@/lib/config";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${SITE_CONFIG.name} — Rental Kamera Jakarta Selatan`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description:
    "Rental kamera dan perlengkapan fotografi di Jakarta Selatan untuk fotografer dan penyelenggara event. Bisa ambil di toko atau diantar bila kurir tersedia",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${montserrat.variable} ${inter.variable} h-full`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <BookingProvider>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </BookingProvider>
      </body>
    </html>
  );
}

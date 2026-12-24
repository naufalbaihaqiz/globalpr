import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { Container } from "@/components/ui/Container";
import { getAuthenticatedAdmin } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export const metadata: Metadata = {
  title: "Login Admin",
  robots: {
    index: false,
    follow: false,
  },
};

async function AdminLoginGate() {
  const admin = await getAuthenticatedAdmin();
  if (admin) {
    redirect("/admin");
  }

  return <AdminLoginForm supabaseConfigured={isSupabaseConfigured()} />;
}

export default function AdminLoginPage() {
  return (
    <section className="py-10 sm:py-16 lg:py-24">
      <Container className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] md:gap-14 lg:gap-24">
        <div className="border-t border-foreground pt-5">
          <p className="text-sm font-semibold uppercase tracking-widest text-muted">
            Fokus Photo Rental / Admin
          </p>
          <h1 className="mt-3 text-4xl font-bold leading-none tracking-[-0.06em] text-foreground sm:text-6xl">
            Masuk admin
          </h1>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted sm:text-base">
            Kelola katalog, stok, dan foto perlengkapan.
          </p>
        </div>

        <Suspense fallback={<p role="status" className="border-t border-border py-5 text-sm text-muted">Memuat formulir masuk…</p>}>
          <AdminLoginGate />
        </Suspense>
      </Container>
    </section>
  );
}

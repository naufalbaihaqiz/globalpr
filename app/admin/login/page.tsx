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
    <section className="py-12 sm:py-20">
      <Container className="max-w-md">
        <div className="mb-6 text-center sm:text-left">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            Area Admin
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
            Masuk Admin
          </h1>
          <p className="mt-2 text-sm text-muted">
            Gunakan email dan password akun admin untuk mengelola kategori,
            barang, stok, dan foto katalog.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="h-72 rounded-2xl border border-border bg-surface shadow-xs" />
          }
        >
          <AdminLoginGate />
        </Suspense>
      </Container>
    </section>
  );
}

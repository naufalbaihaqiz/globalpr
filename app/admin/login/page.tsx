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
        <div className="mb-6">
          <p className="text-xs font-medium uppercase tracking-widest text-[#555555]">
            Area Admin
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-[#111111] sm:text-3xl">
            Masuk Admin
          </h1>
          <p className="mt-2 text-sm text-[#555555]">
            Gunakan email dan password akun admin untuk mengelola kategori,
            barang, stok, dan foto katalog.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="h-72 border border-[#E5E5E5] bg-[#FFFFFF]" />
          }
        >
          <AdminLoginGate />
        </Suspense>
      </Container>
    </section>
  );
}

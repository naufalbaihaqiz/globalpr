import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { Container } from "@/components/ui/Container";
import { getAuthenticatedAdmin } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Panel Admin",
  robots: {
    index: false,
    follow: false,
  },
};

async function ProtectedAdminDashboard() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const supabase = await createSupabaseServerClient();
  const [categoriesResponse, itemsResponse] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, slug")
      .order("name", { ascending: true }),
    supabase
      .from("items")
      .select(
        "id, category_id, name, description, price_per_day, stock, image_path, is_active, is_featured, created_at",
      )
      .order("created_at", { ascending: false }),
  ]);

  if (categoriesResponse.error || itemsResponse.error) {
    return (
      <div className="rounded-2xl border border-danger-border bg-danger-soft p-6 text-sm text-danger">
        Gagal memuat data admin dari Supabase. Periksa koneksi atau kebijakan
        RLS database.
      </div>
    );
  }

  return (
    <AdminDashboardClient
      adminEmail={admin.email ?? "Admin"}
      categories={categoriesResponse.data ?? []}
      items={itemsResponse.data ?? []}
    />
  );
}

export default function AdminDashboardPage() {
  return (
    <section className="py-10 sm:py-14">
      <Container>
        <Suspense
          fallback={
            <div className="space-y-6">
              <div className="h-16 rounded-2xl border border-border bg-surface" />
              <div className="h-96 rounded-2xl border border-border bg-surface" />
            </div>
          }
        >
          <ProtectedAdminDashboard />
        </Suspense>
      </Container>
    </section>
  );
}

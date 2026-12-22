import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Login Admin",
};

export default function AdminLoginPage() {
  return (
    <section className="py-12 sm:py-16">
      <Container className="max-w-md">
        <p className="text-xs font-medium uppercase tracking-widest text-[#555555]">
          Area Admin
        </p>
        <h1 className="mt-3 text-2xl font-semibold text-[#111111]">
          Masuk Admin
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#555555]">
          Autentikasi admin dengan email dan password Supabase akan dilengkapi
          pada Tahap 5.
        </p>
      </Container>
    </section>
  );
}

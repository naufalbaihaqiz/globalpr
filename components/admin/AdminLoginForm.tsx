"use client";

import { useActionState } from "react";
import { loginAdminAction, type ActionFeedback } from "@/app/admin/actions";
import { Button } from "@/components/ui/Button";

const INITIAL_FEEDBACK: ActionFeedback = {
  error: null,
  success: null,
};

interface AdminLoginFormProps {
  supabaseConfigured: boolean;
}

export function AdminLoginForm({ supabaseConfigured }: AdminLoginFormProps) {
  const [state, formAction, isPending] = useActionState(
    loginAdminAction,
    INITIAL_FEEDBACK,
  );

  return (
    <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8">
      {!supabaseConfigured ? (
        <div className="mb-6 border border-[#111111] p-4 text-xs leading-relaxed text-[#111111]">
          Environment variable Supabase belum diisi (
          <code className="break-all">NEXT_PUBLIC_SUPABASE_URL</code> dan{" "}
          <code className="break-all">
            NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
          </code>
          ). Atur di <code>.env.local</code> atau pengaturan hosting sebelum
          login admin.
        </div>
      ) : null}

      <form action={formAction} className="space-y-5">
        <div>
          <label
            htmlFor="admin-email"
            className="block text-xs font-medium uppercase tracking-wider text-[#555555]"
          >
            Email Admin
          </label>
          <input
            id="admin-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="mt-1.5 w-full border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="block text-xs font-medium uppercase tracking-wider text-[#555555]"
          >
            Password
          </label>
          <input
            id="admin-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="mt-1.5 w-full border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
          />
        </div>

        {state.error ? (
          <p
            role="alert"
            className="border border-[#111111] px-3.5 py-2.5 text-xs text-[#111111]"
          >
            {state.error}
          </p>
        ) : null}

        <Button
          type="submit"
          variant="primary"
          disabled={isPending || !supabaseConfigured}
          className="w-full"
        >
          {isPending ? "Memeriksa akses..." : "Masuk"}
        </Button>
      </form>

      <p className="mt-6 border-t border-[#E5E5E5] pt-4 text-xs leading-relaxed text-[#555555]">
        Tidak ada pendaftaran akun dari web. Akun admin dibuat secara manual di
        dashboard Supabase dan didaftarkan pada tabel <code>admins</code>.
      </p>
    </div>
  );
}

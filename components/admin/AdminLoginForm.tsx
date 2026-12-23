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
    <div className="rounded-2xl border border-border bg-background p-6 sm:p-8">
      {!supabaseConfigured ? (
        <div className="mb-6 rounded-xl border border-foreground p-4 text-xs leading-relaxed text-foreground">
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
            className="block text-xs font-semibold uppercase tracking-widest text-muted"
          >
            Email Admin
          </label>
          <input
            id="admin-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-foreground focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="block text-xs font-semibold uppercase tracking-widest text-muted"
          >
            Password
          </label>
          <input
            id="admin-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-foreground focus:outline-none"
          />
        </div>

        {state.error ? (
          <p
            role="alert"
            className="rounded-lg border border-foreground px-3.5 py-2.5 text-sm text-foreground"
          >
            {state.error}
          </p>
        ) : null}

        <Button
          type="submit"
          variant="primary"
          disabled={isPending || !supabaseConfigured}
          className="min-h-12 w-full"
        >
          {isPending ? "Memeriksa akses..." : "Masuk"}
        </Button>
      </form>

      <p className="mt-6 border-t border-border pt-4 text-xs leading-relaxed text-muted">
        Tidak ada pendaftaran akun dari web. Akun admin dibuat secara manual di
        dashboard Supabase dan didaftarkan pada tabel <code>admins</code>.
      </p>
    </div>
  );
}

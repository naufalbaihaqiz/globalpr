"use client";

import { Eye, EyeOff, LogIn } from "lucide-react";
import { useActionState, useState, useSyncExternalStore } from "react";
import { loginAdminAction, type ActionFeedback } from "@/app/admin/actions";
import { Button } from "@/components/ui/Button";

const REMEMBERED_EMAIL_KEY = "fokus_rental_jakarta_admin_email";

const INITIAL_FEEDBACK: ActionFeedback = {
  error: null,
  success: null,
};

function subscribeNoop(): () => void {
  return () => {};
}

function readRememberedEmail(): string {
  if (typeof window === "undefined") {
    return "";
  }

  try {
    return window.localStorage.getItem(REMEMBERED_EMAIL_KEY) ?? "";
  } catch {
    return "";
  }
}

interface AdminLoginFormProps {
  supabaseConfigured: boolean;
}

export function AdminLoginForm({ supabaseConfigured }: AdminLoginFormProps) {
  const rememberedEmail = useSyncExternalStore(
    subscribeNoop,
    readRememberedEmail,
    () => "",
  );

  const [emailInput, setEmailInput] = useState<string | null>(null);
  const [rememberEmailOverride, setRememberEmailOverride] = useState<
    boolean | null
  >(null);
  const [showPassword, setShowPassword] = useState(false);

  const [state, formAction, isPending] = useActionState(
    loginAdminAction,
    INITIAL_FEEDBACK,
  );

  const emailValue = emailInput ?? rememberedEmail;
  const rememberEmail = rememberEmailOverride ?? Boolean(rememberedEmail);

  function handleSubmit() {
    try {
      if (rememberEmail && emailValue.trim()) {
        window.localStorage.setItem(REMEMBERED_EMAIL_KEY, emailValue.trim());
      } else {
        window.localStorage.removeItem(REMEMBERED_EMAIL_KEY);
      }
    } catch {
      // Abaikan jika penyimpanan browser tidak tersedia.
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-8">
      {!supabaseConfigured ? (
        <div
          role="status"
          className="mb-6 rounded-xl border border-accent-border bg-accent-soft p-4 text-xs leading-relaxed text-foreground"
        >
          Layanan autentikasi belum terhubung. Lengkapi konfigurasi Supabase di
          pengaturan aplikasi sebelum masuk.
        </div>
      ) : null}

      <form action={formAction} onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="admin-email"
            className="block text-xs font-semibold uppercase tracking-widest text-muted"
          >
            Email
          </label>
          <input
            id="admin-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={emailValue}
            onChange={(event) => setEmailInput(event.target.value)}
            placeholder="admin@fokusrentaljakarta.id"
            className="mt-1.5 min-h-12 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:bg-surface focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="block text-xs font-semibold uppercase tracking-widest text-muted"
          >
            Password
          </label>
          <div className="relative mt-1.5">
            <input
              id="admin-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              placeholder="Masukkan password"
              className="min-h-12 w-full rounded-xl border border-border bg-background py-2.5 pl-4 pr-12 text-sm text-foreground placeholder:text-muted focus:border-accent focus:bg-surface focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword ? "Sembunyikan password" : "Tampilkan password"
              }
              aria-pressed={showPassword}
              aria-controls="admin-password"
              className="absolute right-1.5 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-subtle hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff aria-hidden="true" className="size-5" />
              ) : (
                <Eye aria-hidden="true" className="size-5" />
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <label className="inline-flex min-h-10 cursor-pointer items-center gap-2.5 text-sm text-foreground">
            <input
              type="checkbox"
              checked={rememberEmail}
              onChange={(event) =>
                setRememberEmailOverride(event.target.checked)
              }
              className="h-4 w-4 accent-[#2563EB]"
            />
            <span>Ingat email saya</span>
          </label>
        </div>

        {state.error ? (
          <p
            role="alert"
            className="rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm text-danger"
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
          <LogIn aria-hidden="true" className="size-4 shrink-0" />
          <span>{isPending ? "Memeriksa akses..." : "Masuk"}</span>
        </Button>
      </form>

      <p className="mt-6 border-t border-border pt-4 text-xs leading-relaxed text-muted">
        Khusus admin terdaftar. Tidak ada pendaftaran akun di situs ini.
      </p>
    </div>
  );
}

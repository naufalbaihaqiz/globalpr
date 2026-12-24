"use client";

import { useActionState, useState, useSyncExternalStore } from "react";
import { loginAdminAction, type ActionFeedback } from "@/app/admin/actions";
import { Button } from "@/components/ui/Button";

const REMEMBERED_EMAIL_KEY = "fokus_photo_rental_admin_email";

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

function EyeIcon({ visible }: { visible: boolean }) {
  if (visible) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className="size-5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 3l18 18" />
        <path d="M10.58 10.58a2 2 0 1 0 2.83 2.83" />
        <path d="M9.88 5.09A10.94 10.94 0 0 1 12 4.91c5 0 9.27 3.11 11 7.5a11.83 11.83 0 0 1-4.16 5.19" />
        <path d="M6.61 6.61A11.84 11.84 0 0 0 1 12.41c1.73 4.39 6 7.5 11 7.5a10.9 10.9 0 0 0 3.39-.54" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className="size-5"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M1 12s4-7.5 11-7.5S23 12 23 12s-4 7.5-11 7.5S1 12 1 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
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
    <div className="min-w-0 border-t border-border pt-5">
      {!supabaseConfigured ? (
        <div role="status" className="mb-6 border-l border-foreground pl-3 text-sm leading-relaxed text-muted">
          Layanan autentikasi belum terhubung. Lengkapi konfigurasi Supabase di
          pengaturan aplikasi sebelum masuk.
        </div>
      ) : null}

      <form action={formAction} onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="admin-email"
            className="block text-sm font-semibold text-foreground"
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
            placeholder="admin@fokusphotorental.id"
            className="mt-1.5 min-h-12 w-full border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted focus-visible:border-foreground"
          />
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="block text-sm font-semibold text-foreground"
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
              className="min-h-12 w-full border border-border bg-background py-2.5 pl-3.5 pr-14 text-sm text-foreground placeholder:text-muted focus-visible:border-foreground"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword ? "Sembunyikan password" : "Tampilkan password"
              }
              aria-pressed={showPassword}
              aria-controls="admin-password"
              className="absolute right-1 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center text-muted hover:text-foreground"
            >
              <EyeIcon visible={showPassword} />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-foreground">
            <input
              type="checkbox"
              checked={rememberEmail}
              onChange={(event) =>
                setRememberEmailOverride(event.target.checked)
              }
              className="h-4 w-4 accent-[#111111]"
            />
            <span>Ingat email saya</span>
          </label>
        </div>

        {state.error ? (
          <p
            role="alert"
            className="border-l border-foreground pl-3 text-sm text-foreground"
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

      <p className="mt-6 border-t border-border pt-4 text-sm leading-relaxed text-muted">
        Khusus admin terdaftar. Tidak ada pendaftaran akun di situs ini.
      </p>
    </div>
  );
}

import type { User } from "@supabase/supabase-js";
import { connection } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Memverifikasi hak admin di sisi server:
 * 1. Mengecek sesi pengguna terautentikasi melalui Supabase Auth.
 * 2. Mengecek keberadaan user_id pada tabel `admins` (dilindungi RLS).
 */
export async function getAuthenticatedAdmin(): Promise<User | null> {
  await connection();

  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const { data: adminRecord, error: adminError } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !adminRecord) {
    return null;
  }

  return user;
}

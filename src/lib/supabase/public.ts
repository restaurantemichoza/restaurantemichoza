import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let browserSingleton: SupabaseClient | null = null;

/** Cliente sin sesión para lecturas públicas (al compilar y en el navegador). */
export function publicClient(): SupabaseClient {
  if (typeof window !== "undefined" && browserSingleton) return browserSingleton;
  const c = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "michoza-public" },
  });
  if (typeof window !== "undefined") browserSingleton = c;
  return c;
}

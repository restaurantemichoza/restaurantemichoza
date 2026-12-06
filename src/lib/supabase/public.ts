import { createClient } from "@supabase/supabase-js";

/** Cliente sin sesión para lecturas públicas en el servidor (cacheables). */
export function publicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}

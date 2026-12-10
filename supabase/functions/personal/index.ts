// Crea, edita y elimina cuentas del personal (meseros, cocina, bar, caja).
// Solo el dueño o un administrador puede usarla. La clave de servicio nunca sale del servidor.
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const ROLES = ["admin", "editor", "mesero", "cocina", "bar", "caja"];
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });

  // ¿Quién llama? Debe ser dueño o administrador activo
  const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: who } = jwt ? await admin.auth.getUser(jwt) : { data: null };
  if (!who?.user) return json({ error: "Inicie sesión de nuevo." }, 401);
  const { data: me } = await admin.from("admins").select("role, active").eq("user_id", who.user.id).maybeSingle();
  if (!me?.active || !["owner", "admin"].includes(me.role)) {
    return json({ error: "Solo el dueño o un administrador puede gestionar al personal." }, 403);
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Solicitud no válida." }, 400);
  }
  const action = String(body.action ?? "");

  if (action === "create") {
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const full_name = String(body.full_name ?? "").trim().slice(0, 80) || null;
    const role = String(body.role ?? "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "El correo no es válido." }, 400);
    if (password.length < 8) return json({ error: "La contraseña debe tener al menos 8 caracteres." }, 400);
    if (!ROLES.includes(role)) return json({ error: "Rol no válido." }, 400);

    const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name } });
    if (error || !data.user) {
      const msg = /already|registered|exists/i.test(error?.message ?? "") ? "Ya existe una cuenta con ese correo." : (error?.message ?? "No se pudo crear.");
      return json({ error: msg }, 400);
    }
    const { error: e2 } = await admin.from("admins").insert({ user_id: data.user.id, role, full_name, email, active: true });
    if (e2) {
      await admin.auth.admin.deleteUser(data.user.id);
      return json({ error: e2.message }, 400);
    }
    return json({ ok: true, user_id: data.user.id });
  }

  if (action === "password") {
    const user_id = String(body.user_id ?? "");
    const password = String(body.password ?? "");
    if (password.length < 8) return json({ error: "La contraseña debe tener al menos 8 caracteres." }, 400);
    const { data: row } = await admin.from("admins").select("role").eq("user_id", user_id).maybeSingle();
    if (!row) return json({ error: "Esa persona no es parte del personal." }, 404);
    if (row.role === "owner" && user_id !== who.user.id) return json({ error: "No se puede cambiar la contraseña del dueño." }, 403);
    const { error } = await admin.auth.admin.updateUserById(user_id, { password });
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true });
  }

  if (action === "delete") {
    const user_id = String(body.user_id ?? "");
    if (user_id === who.user.id) return json({ error: "No puede eliminar su propia cuenta." }, 400);
    const { data: row } = await admin.from("admins").select("role").eq("user_id", user_id).maybeSingle();
    if (!row) return json({ error: "Esa persona no es parte del personal." }, 404);
    if (row.role === "owner") return json({ error: "No se puede eliminar al dueño." }, 403);
    const { error } = await admin.auth.admin.deleteUser(user_id);
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true });
  }

  return json({ error: "Acción no válida." }, 400);
});

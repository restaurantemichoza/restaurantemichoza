// Personal del restaurante: cuentas, PIN y equipos autorizados.
// - pin_login / device_check: abiertos, pero solo funcionan desde un equipo activado.
// - El resto: solo el dueño o un administrador activo.
// La clave de servicio nunca sale del servidor.
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const ROLES = ["admin", "editor", "mesero", "cocina", "bar", "caja"];
const MODULES = ["comandas", "cocina", "bar", "caja"];
const MAX_FAILS = 5;
const LOCK_SECONDS = 120;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const sha256 = async (s: string) =>
  Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
const randomHex = (bytes: number) =>
  Array.from(crypto.getRandomValues(new Uint8Array(bytes))).map((b) => b.toString(16).padStart(2, "0")).join("");

const cleanModules = (m: unknown): string[] | null =>
  Array.isArray(m) ? [...new Set(m.map(String).filter((x) => MODULES.includes(x)))] : null;

const pinError = (msg: string) =>
  /PIN_DUPLICADO/.test(msg) ? "Ese PIN ya lo usa otra persona. Elija otro." : /PIN_FORMATO/.test(msg) ? "El PIN debe tener 4 números." : msg;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Solicitud no válida." }, 400);
  }
  const action = String(body.action ?? "");

  // ---------- Acciones desde un equipo activado (sin sesión) ----------
  const findDevice = async () => {
    const id = String(body.device_id ?? "");
    const secret = String(body.secret ?? "");
    if (!/^[0-9a-f-]{36}$/.test(id) || secret.length < 32) return null;
    const { data } = await admin.from("pos_devices").select("*").eq("id", id).maybeSingle();
    if (!data || !data.active || data.secret_hash !== (await sha256(secret))) return null;
    return data as { id: string; name: string; failed: number; locked_until: string | null };
  };

  if (action === "device_check") {
    const device = await findDevice();
    return device ? json({ ok: true, name: device.name }) : json({ error: "Este equipo ya no está autorizado." }, 403);
  }

  if (action === "pin_login") {
    const device = await findDevice();
    if (!device) return json({ error: "Este equipo no está autorizado para entrar con PIN.", device: false }, 403);
    if (device.locked_until && new Date(device.locked_until) > new Date()) {
      const s = Math.ceil((new Date(device.locked_until).getTime() - Date.now()) / 1000);
      return json({ error: `Demasiados intentos. Espere ${s} segundos.`, wait: s }, 429);
    }
    const pin = String(body.pin ?? "");
    const { data: userId } = /^[0-9]{4}$/.test(pin) ? await admin.rpc("pin_find", { p_pin: pin }) : { data: null };
    if (!userId) {
      const failed = device.failed + 1;
      const lock = failed >= MAX_FAILS;
      await admin.from("pos_devices").update({
        failed: lock ? 0 : failed,
        locked_until: lock ? new Date(Date.now() + LOCK_SECONDS * 1000).toISOString() : null,
      }).eq("id", device.id);
      return json({ error: lock ? `PIN incorrecto. Equipo bloqueado ${LOCK_SECONDS / 60} minutos.` : "PIN incorrecto.", left: lock ? 0 : MAX_FAILS - failed }, 401);
    }
    const { data: u } = await admin.auth.admin.getUserById(userId as string);
    const email = u?.user?.email;
    if (!email) return json({ error: "La cuenta no tiene acceso." }, 400);
    const { data: link, error: e1 } = await admin.auth.admin.generateLink({ type: "magiclink", email });
    if (e1 || !link?.properties?.hashed_token) return json({ error: e1?.message ?? "No se pudo iniciar sesión." }, 500);
    const pub = createClient(url, Deno.env.get("SUPABASE_ANON_KEY") ?? service, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: v, error: e2 } = await pub.auth.verifyOtp({ token_hash: link.properties.hashed_token, type: "magiclink" });
    if (e2 || !v.session) return json({ error: e2?.message ?? "No se pudo iniciar sesión." }, 500);
    await admin.from("pos_devices").update({ failed: 0, locked_until: null, last_used_at: new Date().toISOString(), last_user: userId }).eq("id", device.id);
    return json({ access_token: v.session.access_token, refresh_token: v.session.refresh_token });
  }

  // ---------- Acciones de gerencia ----------
  const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: who } = jwt ? await admin.auth.getUser(jwt) : { data: null };
  if (!who?.user) return json({ error: "Inicie sesión de nuevo." }, 401);
  const { data: me } = await admin.from("admins").select("role, active").eq("user_id", who.user.id).maybeSingle();
  if (!me?.active || !["owner", "admin"].includes(me.role)) {
    return json({ error: "Solo el dueño o un administrador puede gestionar al personal." }, 403);
  }

  if (action === "device_register") {
    const name = String(body.name ?? "").trim().slice(0, 60) || "Equipo";
    const secret = randomHex(32);
    const { data, error } = await admin.from("pos_devices").insert({ name, secret_hash: await sha256(secret), created_by: who.user.id }).select("id").single();
    if (error) return json({ error: error.message }, 400);
    return json({ device_id: data.id, secret, name });
  }

  if (action === "create") {
    let email = String(body.email ?? "").trim().toLowerCase();
    let password = String(body.password ?? "");
    const full_name = String(body.full_name ?? "").trim().slice(0, 80) || null;
    const role = String(body.role ?? "");
    const pin = body.pin ? String(body.pin) : "";
    const modules = cleanModules(body.modules);
    if (!ROLES.includes(role)) return json({ error: "Rol no válido." }, 400);
    if (!email && !pin) return json({ error: "Ponga un PIN o un correo para que pueda entrar." }, 400);
    if (pin && !/^[0-9]{4}$/.test(pin)) return json({ error: "El PIN debe tener 4 números." }, 400);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "El correo no es válido." }, 400);
    if (email && password.length < 8) return json({ error: "La contraseña debe tener al menos 8 caracteres." }, 400);
    if (!email) {
      // Cuenta solo con PIN: correo interno que nunca recibe mensajes
      email = `pin-${randomHex(6)}@personal.michoza.invalid`;
      password = randomHex(24);
    }

    const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name } });
    if (error || !data.user) {
      const msg = /already|registered|exists/i.test(error?.message ?? "") ? "Ya existe una cuenta con ese correo." : (error?.message ?? "No se pudo crear.");
      return json({ error: msg }, 400);
    }
    const uid = data.user.id;
    const { error: e2 } = await admin.from("admins").insert({
      user_id: uid, role, full_name, email: email.endsWith(".invalid") ? null : email, active: true, modules,
    });
    if (e2) {
      await admin.auth.admin.deleteUser(uid);
      return json({ error: e2.message }, 400);
    }
    if (pin) {
      const { error: e3 } = await admin.rpc("pin_set", { p_user: uid, p_pin: pin });
      if (e3) {
        await admin.auth.admin.deleteUser(uid);
        return json({ error: pinError(e3.message) }, 400);
      }
    }
    return json({ ok: true, user_id: uid });
  }

  const user_id = String(body.user_id ?? "");
  const { data: row } = user_id ? await admin.from("admins").select("role").eq("user_id", user_id).maybeSingle() : { data: null };

  if (action === "set_pin") {
    if (!row) return json({ error: "Esa persona no es parte del personal." }, 404);
    if (row.role === "owner" && user_id !== who.user.id && me.role !== "owner") return json({ error: "Solo el dueño puede cambiar su PIN." }, 403);
    const pin = body.pin == null || body.pin === "" ? null : String(body.pin);
    const { error } = pin ? await admin.rpc("pin_set", { p_user: user_id, p_pin: pin }) : await admin.rpc("pin_clear", { p_user: user_id });
    if (error) return json({ error: pinError(error.message) }, 400);
    return json({ ok: true });
  }

  if (action === "password") {
    const password = String(body.password ?? "");
    if (password.length < 8) return json({ error: "La contraseña debe tener al menos 8 caracteres." }, 400);
    if (!row) return json({ error: "Esa persona no es parte del personal." }, 404);
    if (row.role === "owner" && user_id !== who.user.id) return json({ error: "No se puede cambiar la contraseña del dueño." }, 403);
    const { error } = await admin.auth.admin.updateUserById(user_id, { password });
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true });
  }

  if (action === "delete") {
    if (user_id === who.user.id) return json({ error: "No puede eliminar su propia cuenta." }, 400);
    if (!row) return json({ error: "Esa persona no es parte del personal." }, 404);
    if (row.role === "owner") return json({ error: "No se puede eliminar al dueño." }, 403);
    const { error } = await admin.auth.admin.deleteUser(user_id);
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true });
  }

  return json({ error: "Acción no válida." }, 400);
});

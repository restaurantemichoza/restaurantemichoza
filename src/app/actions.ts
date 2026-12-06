"use server";
import { updateTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { publicClient } from "@/lib/supabase/public";
import { CONTENT_TAG } from "@/lib/data";

export type FormState = { ok: boolean; message: string } | null;

const clean = (v: FormDataEntryValue | null, max: number) => {
  const s = typeof v === "string" ? v.trim() : "";
  return s ? s.slice(0, max) : null;
};

/** Guarda un mensaje del formulario público (contacto, reserva o cotización de evento). */
export async function sendMessage(_prev: FormState, form: FormData): Promise<FormState> {
  // Campo trampa para bots: los humanos no lo ven
  if (clean(form.get("website"), 200)) return { ok: true, message: "¡Gracias! Le contactaremos pronto." };

  const kindRaw = clean(form.get("kind"), 20);
  const kind = kindRaw === "reserva" || kindRaw === "evento" ? kindRaw : "contacto";
  const name = clean(form.get("name"), 120);
  const phone = clean(form.get("phone"), 40);
  const email = clean(form.get("email"), 160);
  const message = clean(form.get("message"), 3000);
  const event_date = clean(form.get("event_date"), 10);
  const guestsRaw = Number(form.get("guests"));
  const guests = Number.isFinite(guestsRaw) && guestsRaw > 0 ? Math.min(Math.round(guestsRaw), 2000) : null;

  if (!name || name.length < 2) return { ok: false, message: "Por favor escriba su nombre." };
  if (!phone && !email) return { ok: false, message: "Déjenos un teléfono o un correo para poder responderle." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, message: "El correo no parece válido." };
  if (event_date && !/^\d{4}-\d{2}-\d{2}$/.test(event_date)) return { ok: false, message: "La fecha no es válida." };

  const { error } = await publicClient().from("messages").insert({ kind, name, phone, email, message, event_date, guests });
  if (error) {
    console.error("sendMessage", error);
    return { ok: false, message: "No pudimos enviar su mensaje. Intente de nuevo o escríbanos por WhatsApp." };
  }
  return { ok: true, message: "¡Mensaje enviado! Le responderemos lo antes posible." };
}

/**
 * Llamado desde el panel después de guardar cambios: refresca el sitio público al instante.
 * Verifica que quien lo llama sea administrador.
 */
export async function refreshSite(accessToken: string): Promise<{ ok: boolean }> {
  if (!accessToken) return { ok: false };
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
  const { data, error } = await sb.rpc("is_admin");
  if (error || data !== true) return { ok: false };
  updateTag(CONTENT_TAG);
  return { ok: true };
}

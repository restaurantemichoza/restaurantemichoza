/**
 * Pedidos en mesa: tipos, textos y utilidades compartidas por la pantalla del cliente
 * (/mesa) y las pantallas del personal (comandas, cocina, bar y caja).
 */

export type Station = "cocina" | "bar";
export type OrderStatus = "enviado" | "confirmado" | "preparando" | "listo" | "entregado" | "rechazado" | "cancelado";
export type ItemStatus = "pendiente" | "preparando" | "listo" | "entregado" | "cancelado";
export type PaymentMethod = "efectivo" | "tarjeta" | "transferencia" | "mixto";
export type StaffRole = "owner" | "admin" | "editor" | "mesero" | "cocina" | "bar" | "caja";

/** Grupo de opciones de un plato (término, salsa, acompañante…) */
export type OptionGroup = { name: string; required?: boolean; max?: number; choices: { name: string; price?: number }[] };
export type ChosenOption = { group: string; choice: string; price?: number };

export type DiningTable = {
  id: string;
  label: string;
  area: string;
  menu_id: string | null;
  token: string;
  seats: number | null;
  active: boolean;
  sort: number;
};

export type TableSession = {
  id: string;
  table_id: string;
  status: "abierta" | "cerrada";
  bill_requested: boolean;
  payment_method: PaymentMethod | null;
  total: number | null;
  opened_at: string;
  closed_at: string | null;
};

export type OrderItem = {
  id: string;
  order_id: string;
  menu_item_id: string | null;
  name: string;
  qty: number;
  unit_price: number;
  options: ChosenOption[];
  note: string | null;
  station: Station;
  status: ItemStatus;
  created_at: string;
  started_at: string | null;
  ready_at: string | null;
};

export type Order = {
  id: string;
  number: number;
  session_id: string;
  table_id: string;
  status: OrderStatus;
  source: "qr" | "mesero";
  customer_name: string | null;
  note: string | null;
  reject_reason: string | null;
  total: number;
  created_at: string;
  confirmed_at: string | null;
  ready_at: string | null;
  delivered_at: string | null;
};

export type ServiceCall = {
  id: string;
  table_id: string;
  session_id: string | null;
  kind: "mesero" | "cuenta";
  payment_method: PaymentMethod | null;
  status: "pendiente" | "atendida";
  created_at: string;
};

export const ORDER_STATUS: Record<OrderStatus, { label: string; tone: string; dot: string }> = {
  enviado: { label: "Por confirmar", tone: "bg-sky-50 text-sky-700 ring-sky-200", dot: "bg-sky-500" },
  confirmado: { label: "Confirmado", tone: "bg-indigo-50 text-indigo-700 ring-indigo-200", dot: "bg-indigo-500" },
  preparando: { label: "En preparación", tone: "bg-amber-50 text-amber-700 ring-amber-200", dot: "bg-amber-500" },
  listo: { label: "Listo", tone: "bg-emerald-50 text-emerald-700 ring-emerald-200", dot: "bg-emerald-500" },
  entregado: { label: "Entregado", tone: "bg-slate-100 text-slate-600 ring-slate-200", dot: "bg-slate-400" },
  rechazado: { label: "Rechazado", tone: "bg-rose-50 text-rose-700 ring-rose-200", dot: "bg-rose-500" },
  cancelado: { label: "Cancelado", tone: "bg-slate-100 text-slate-500 ring-slate-200", dot: "bg-slate-400" },
};

export const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  efectivo: "Efectivo",
  tarjeta: "Tarjeta",
  transferencia: "Transferencia",
  mixto: "Mixto",
};

export const ROLE_LABEL: Record<StaffRole, string> = {
  owner: "Dueño",
  admin: "Administrador",
  editor: "Editor de contenido",
  mesero: "Mesero / comandas",
  cocina: "Cocina",
  bar: "Bar",
  caja: "Caja",
};

const money = new Intl.NumberFormat("es-NI", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
export const cs = (n: number | null | undefined) => `C$ ${money.format(Number(n ?? 0))}`;

/** Minutos transcurridos desde una fecha */
export const minutesSince = (iso: string | null | undefined, now = Date.now()) =>
  iso ? Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60000)) : 0;

export const timeOf = (iso: string) =>
  new Intl.DateTimeFormat("es-NI", { hour: "numeric", minute: "2-digit", timeZone: "America/Managua" }).format(new Date(iso));

export const optionsText = (opts: ChosenOption[] | null | undefined) => (opts ?? []).map((o) => o.choice).join(" · ");

/** Convierte un error de Supabase en un mensaje claro (las funciones envían el texto en `hint`). */
export function orderError(e: unknown): string {
  const err = e as { hint?: string; message?: string } | null;
  if (err?.hint) return err.hint;
  const m = err?.message ?? "";
  if (/Failed to fetch|NetworkError|network/i.test(m)) return "Sin conexión. Revise su internet e intente de nuevo.";
  if (/row-level security|permission denied/i.test(m)) return "No tiene permiso para esta acción.";
  return m || "Algo salió mal. Intente de nuevo.";
}

/** Sonido corto de aviso (no necesita archivos). El navegador lo permite después del primer toque. */
let audioCtx: AudioContext | null = null;
export function unlockSound() {
  try {
    audioCtx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (audioCtx.state === "suspended") void audioCtx.resume();
  } catch {}
}
export function beep(kind: "nuevo" | "listo" | "llamada" = "nuevo") {
  try {
    unlockSound();
    if (!audioCtx) return;
    const notes = kind === "nuevo" ? [880, 1175] : kind === "listo" ? [660, 880, 1320] : [988, 784, 988];
    notes.forEach((f, i) => {
      const o = audioCtx!.createOscillator();
      const g = audioCtx!.createGain();
      o.type = "sine";
      o.frequency.value = f;
      const t = audioCtx!.currentTime + i * 0.16;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.35, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
      o.connect(g).connect(audioCtx!.destination);
      o.start(t);
      o.stop(t + 0.16);
    });
  } catch {}
}

/** Dirección pública del QR de una mesa */
export function tableUrl(token: string) {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const origin = typeof window !== "undefined" ? window.location.origin : (process.env.NEXT_PUBLIC_SITE_URL ?? "");
  return `${origin.replace(/\/$/, "")}${base}/mesa/?t=${encodeURIComponent(token)}`;
}

/** Áreas sugeridas (coinciden con los espacios del restaurante) */
export const AREAS = ["Restaurante", "Terraza", "Sports Bar", "Runaway Club", "Área de pesca", "Salón de eventos"];

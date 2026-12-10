// Equipos autorizados para entrar con PIN y módulos por persona.
import type { StaffRole } from "./orders";

export type Module = "comandas" | "cocina" | "bar" | "caja";
export const MODULES: { id: Module; label: string }[] = [
  { id: "comandas", label: "Comandas" },
  { id: "cocina", label: "Cocina" },
  { id: "bar", label: "Bar" },
  { id: "caja", label: "Caja" },
];

/** Pantallas operativas que trae cada rol si no se personalizan */
export const DEFAULT_MODULES: Record<StaffRole, Module[]> = {
  owner: ["comandas", "cocina", "bar", "caja"],
  admin: ["comandas", "cocina", "bar", "caja"],
  editor: [],
  mesero: ["comandas", "caja"],
  cocina: ["cocina"],
  bar: ["bar"],
  caja: ["caja", "comandas"],
};

export const effectiveModules = (role: StaffRole | null, modules: string[] | null | undefined): Module[] => {
  if (!role) return [];
  if (role === "owner" || role === "admin") return DEFAULT_MODULES[role];
  return (modules ?? DEFAULT_MODULES[role]) as Module[];
};

export const FN_URL = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/personal`;

/** Llama a la función del servidor del personal */
export async function staffFn(body: Record<string, unknown>, accessToken?: string) {
  const res = await fetch(FN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: JSON.stringify(body),
  }).catch(() => null);
  if (!res) return { ok: false, status: 0, data: { error: "Sin conexión. Intente de nuevo." } as Record<string, unknown> };
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  return { ok: res.ok, status: res.status, data };
}

const KEY = "michoza-equipo";
export type Device = { device_id: string; secret: string; name: string };

export function getDevice(): Device | null {
  if (typeof window === "undefined") return null;
  try {
    const d = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return d?.device_id && d?.secret ? d : null;
  } catch {
    return null;
  }
}
export const saveDevice = (d: Device) => localStorage.setItem(KEY, JSON.stringify(d));
export const forgetDevice = () => localStorage.removeItem(KEY);

export function guessDeviceName() {
  if (typeof navigator === "undefined") return "Equipo";
  const ua = navigator.userAgent;
  const kind = /iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua)) ? "Tableta" : /Mobi|iPhone|Android/i.test(ua) ? "Celular" : "Computadora";
  return `${kind} ${new Date().toLocaleDateString("es-NI", { day: "numeric", month: "short" })}`;
}

/** Activa este equipo para entrar con PIN (requiere sesión de dueño o administrador). */
export async function registerThisDevice(accessToken: string, name = guessDeviceName()) {
  const r = await staffFn({ action: "device_register", name }, accessToken);
  if (!r.ok) return { error: String(r.data.error ?? "No se pudo activar el equipo.") };
  saveDevice({ device_id: String(r.data.device_id), secret: String(r.data.secret), name: String(r.data.name) });
  return { error: null };
}

/** Nombre a mostrar: las cuentas solo con PIN usan un correo interno */
export const isPinOnlyEmail = (email?: string | null) => !!email && email.endsWith("@personal.michoza.invalid");

"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { browserClient } from "@/lib/supabase/browser";
import type { StaffRole } from "@/lib/orders";
import { effectiveModules, type Module } from "@/lib/pos";

type Toast = { id: number; kind: "ok" | "error"; text: string };

type Ctx = {
  sb: SupabaseClient;
  session: Session | null;
  /** Puede editar el contenido del sitio (dueño, administrador o editor) */
  isAdmin: boolean | null;
  /** Dueño o administrador: personal, mesas y ventas */
  isManager: boolean;
  /** Rol de la persona en el personal (null si no es parte del personal) */
  role: StaffRole | null;
  /** Pantallas operativas que puede usar (comandas, cocina, bar, caja) */
  modules: Module[];
  /** Nombre de la persona conectada */
  staffName: string | null;
  loading: boolean;
  /** El sitio lee los datos en vivo desde Supabase: lo guardado ya está publicado. */
  publish: () => Promise<void>;
  toast: (text: string, kind?: Toast["kind"]) => void;
  toasts: Toast[];
};

const AdminCtx = createContext<Ctx | null>(null);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const sb = useMemo(() => browserClient(), []);
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<StaffRole | null>(null);
  const [rawModules, setRawModules] = useState<string[] | null>(null);
  const [staffName, setStaffName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    let alive = true;
    const check = async (s: Session | null) => {
      if (!alive) return;
      setSession(s);
      if (!s) {
        setRole(null);
        setLoading(false);
        return;
      }
      const { data } = await sb.rpc("my_staff");
      if (!alive) return;
      const me = (data as { role: StaffRole; modules: string[] | null; full_name: string | null }[] | null)?.[0];
      setRole(me?.role ?? null);
      setRawModules(me?.modules ?? null);
      setStaffName(me?.full_name ?? null);
      setLoading(false);
    };
    sb.auth.getSession().then(({ data }) => check(data.session));
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => {
      // Diferido para no bloquear el callback de auth
      setTimeout(() => check(s), 0);
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, [sb]);

  const toast = useCallback((text: string, kind: Toast["kind"] = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);

  const publish = useCallback(async () => {}, []);

  const isAdmin = session ? role === "owner" || role === "admin" || role === "editor" : null;
  const isManager = role === "owner" || role === "admin";
  const modules = useMemo(() => effectiveModules(role, rawModules), [role, rawModules]);
  return <AdminCtx value={{ sb, session, isAdmin, isManager, role, modules, staffName, loading, publish, toast, toasts }}>{children}</AdminCtx>;
}

export function useAdmin() {
  const ctx = useContext(AdminCtx);
  if (!ctx) throw new Error("useAdmin debe usarse dentro de AdminProvider");
  return ctx;
}

/** Ejecuta una operación de guardado con mensajes y publicación automática. */
export function useSaver() {
  const { publish, toast } = useAdmin();
  return useCallback(
    async (fn: () => PromiseLike<{ error: { message: string } | null }>, okText = "Cambios guardados y publicados") => {
      const res = await fn();
      if (res.error) {
        toast(traducirError(res.error.message), "error");
        return false;
      }
      await publish();
      toast(okText);
      return true;
    },
    [publish, toast],
  );
}

export function traducirError(msg: string) {
  if (/JWT|session|token/i.test(msg)) return "Su sesión expiró. Vuelva a iniciar sesión.";
  if (/duplicate key/i.test(msg)) return "Ya existe un registro con ese identificador.";
  if (/violates check constraint/i.test(msg)) return "Revise los datos: hay un valor no permitido (por ejemplo, fechas invertidas).";
  if (/row-level security|permission denied/i.test(msg)) return "No tiene permiso para esta acción.";
  if (/Failed to fetch|NetworkError/i.test(msg)) return "Sin conexión. Revise su internet e intente de nuevo.";
  return msg;
}

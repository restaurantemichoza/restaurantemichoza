"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, Wifi, WifiOff } from "lucide-react";
import { useAdmin } from "./admin-context";
import { unlockSound, type DiningTable, type Order, type OrderItem, type ServiceCall, type TableSession } from "@/lib/orders";

export type LiveOrder = Order & { order_items: OrderItem[] };
export type LiveData = {
  tables: DiningTable[];
  sessions: TableSession[];
  orders: LiveOrder[];
  calls: ServiceCall[];
};

const EMPTY: LiveData = { tables: [], sessions: [], orders: [], calls: [] };

/**
 * Datos en vivo de la operación: mesas, cuentas abiertas, pedidos y llamadas.
 * Se suscribe a Supabase Realtime y vuelve a leer todo ante cualquier cambio,
 * así nunca queda desactualizado aunque se pierdan mensajes.
 */
export function useLiveOrders() {
  const { sb, toast } = useAdmin();
  const [data, setData] = useState<LiveData | null>(null);
  const [online, setOnline] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async () => {
    const [t, s, c] = await Promise.all([
      sb.from("dining_tables").select("*").order("sort").order("label"),
      sb.from("table_sessions").select("*").eq("status", "abierta"),
      sb.from("service_calls").select("*").eq("status", "pendiente").order("created_at"),
    ]);
    const err = t.error || s.error || c.error;
    if (err) {
      setOnline(false);
      return;
    }
    const sessions = (s.data ?? []) as TableSession[];
    let orders: LiveOrder[] = [];
    if (sessions.length) {
      const { data: o, error } = await sb
        .from("orders")
        .select("*, order_items(*)")
        .in("session_id", sessions.map((x) => x.id))
        .order("created_at", { ascending: true });
      if (error) {
        setOnline(false);
        return;
      }
      orders = (o ?? []) as LiveOrder[];
      orders.forEach((x) => x.order_items.sort((a, b) => a.created_at.localeCompare(b.created_at)));
    }
    setOnline(true);
    setData({ tables: (t.data ?? []) as DiningTable[], sessions, orders, calls: (c.data ?? []) as ServiceCall[] });
  }, [sb]);

  const reload = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(load, 250);
  }, [load]);

  useEffect(() => {
    load();
    const ch = sb
      .channel("operacion")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, reload)
      .on("postgres_changes", { event: "*", schema: "public", table: "order_items" }, reload)
      .on("postgres_changes", { event: "*", schema: "public", table: "service_calls" }, reload)
      .on("postgres_changes", { event: "*", schema: "public", table: "table_sessions" }, reload)
      .on("postgres_changes", { event: "*", schema: "public", table: "dining_tables" }, reload)
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          setOnline(true);
          reload();
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") setOnline(false);
      });
    // Respaldo: si el tiempo real falla, igual se actualiza cada 20 s
    const poll = setInterval(load, 20000);
    const onVis = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("online", load);
    return () => {
      clearInterval(poll);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("online", load);
      sb.removeChannel(ch);
    };
  }, [sb, load, reload]);

  /** Ejecuta una acción y refresca; muestra el error si falla */
  const act = useCallback(
    async (fn: () => PromiseLike<{ error: { message: string; hint?: string } | null }>, ok?: string) => {
      const { error } = await fn();
      if (error) {
        toast(error.hint || error.message, "error");
        return false;
      }
      if (ok) toast(ok);
      reload();
      return true;
    },
    [toast, reload],
  );

  return { data: data ?? EMPTY, ready: !!data, online, reload, act };
}

/** Reloj que avanza cada 30 s (para los minutos transcurridos) */
export function useNow(ms = 30000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

/** Botón para activar el sonido (los navegadores lo exigen) y estado de conexión */
export function LiveStatus({ online, sound, setSound, dark }: { online: boolean; sound: boolean; setSound: (v: boolean) => void; dark?: boolean }) {
  const base = dark ? "bg-white/10 text-white hover:bg-white/15" : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50";
  return (
    <div className="flex items-center gap-2">
      <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${online ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200" : "bg-rose-50 text-rose-700 ring-1 ring-rose-200"}`}>
        {online ? <><span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex size-2 rounded-full bg-emerald-500" /></span><Wifi className="size-3.5" /> En vivo</> : <><WifiOff className="size-3.5" /> Reconectando…</>}
      </span>
      <button
        type="button"
        onClick={() => {
          unlockSound();
          setSound(!sound);
        }}
        className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition ${sound ? base : "bg-brand text-white animate-pulse"}`}
      >
        {sound ? <><Volume2 className="size-4" /> Sonido activo</> : <><VolumeX className="size-4" /> Activar sonido</>}
      </button>
    </div>
  );
}

/** Recuerda si el sonido está activo en esta tableta */
export function useSoundPref(key: string) {
  const [sound, setSoundState] = useState(false);
  useEffect(() => {
    try {
      setSoundState(localStorage.getItem(`sonido-${key}`) === "1");
    } catch {}
    // El navegador solo permite sonar después de un toque en la pantalla
    window.addEventListener("pointerdown", unlockSound, { once: true });
    return () => window.removeEventListener("pointerdown", unlockSound);
  }, [key]);
  const setSound = (v: boolean) => {
    setSoundState(v);
    try {
      localStorage.setItem(`sonido-${key}`, v ? "1" : "0");
    } catch {}
  };
  return [sound, setSound] as const;
}

/** Detecta elementos nuevos entre una carga y otra (para sonar solo cuando llega algo) */
export function useNewIds(ids: string[], ready: boolean, onNew: (fresh: string[]) => void) {
  const seen = useRef<Set<string> | null>(null);
  const key = ids.join(",");
  useEffect(() => {
    if (!ready) return;
    if (!seen.current) {
      seen.current = new Set(ids);
      return;
    }
    const fresh = ids.filter((id) => !seen.current!.has(id));
    ids.forEach((id) => seen.current!.add(id));
    if (fresh.length) onNew(fresh);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ready]);
}

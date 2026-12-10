"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, ChefHat, Flame, LoaderCircle, LogOut, PackageX, RotateCcw, Search, StickyNote, Wine } from "lucide-react";
import { useAdmin } from "./admin-context";
import { LiveStatus, useLiveOrders, useNewIds, useNow, useSoundPref, type LiveOrder } from "./live-orders";
import { Modal, inputCls } from "./ui";
import { beep, minutesSince, optionsText, timeOf, type ItemStatus, type OrderItem, type Station } from "@/lib/orders";

const NEXT: Partial<Record<ItemStatus, ItemStatus>> = { pendiente: "preparando", preparando: "listo" };

/** Colores del ticket según el tiempo de espera */
function ageTone(min: number) {
  if (min >= 20) return { bar: "bg-rose-500", text: "text-rose-600", ring: "ring-rose-300" };
  if (min >= 10) return { bar: "bg-amber-400", text: "text-amber-600", ring: "ring-amber-200" };
  return { bar: "bg-emerald-500", text: "text-emerald-600", ring: "ring-slate-200" };
}

export function KitchenDisplay({ station }: { station: Station }) {
  const { sb, isManager, isAdmin, modules, staffName } = useAdmin();
  const other: Station = station === "cocina" ? "bar" : "cocina";
  const { data, ready, online, act } = useLiveOrders();
  const [sound, setSound] = useSoundPref(station);
  const [stock, setStock] = useState(false);
  const now = useNow(15000);
  const title = station === "cocina" ? "Cocina" : "Bar";
  const Icon = station === "cocina" ? ChefHat : Wine;

  const tables = useMemo(() => new Map(data.tables.map((t) => [t.id, t])), [data.tables]);

  // Tickets: pedidos confirmados con platos de esta estación por preparar
  const tickets = useMemo(
    () =>
      data.orders
        .filter((o) => ["confirmado", "preparando", "listo"].includes(o.status))
        .map((o) => ({ order: o, items: o.order_items.filter((i) => i.station === station && i.status !== "cancelado" && i.status !== "entregado") }))
        .filter((t) => t.items.some((i) => i.status === "pendiente" || i.status === "preparando"))
        .sort((a, b) => (a.order.confirmed_at ?? a.order.created_at).localeCompare(b.order.confirmed_at ?? b.order.created_at)),
    [data.orders, station],
  );

  // Listos en los últimos 20 minutos (para deshacer)
  const done = useMemo(
    () =>
      data.orders
        .flatMap((o) => o.order_items.filter((i) => i.station === station && i.status === "listo").map((i) => ({ order: o, item: i })))
        .filter((x) => minutesSince(x.item.ready_at, now) < 20)
        .sort((a, b) => (b.item.ready_at ?? "").localeCompare(a.item.ready_at ?? ""))
        .slice(0, 8),
    [data.orders, station, now],
  );

  const openIds = tickets.flatMap((t) => t.items.map((i) => i.id));
  useNewIds(openIds, ready, () => sound && beep("nuevo"));

  const setItems = (items: OrderItem[], status: ItemStatus) =>
    act(() => sb.from("order_items").update({ status }).in("id", items.map((i) => i.id)));

  const pending = tickets.reduce((n, t) => n + t.items.filter((i) => i.status === "pendiente").length, 0);
  const cooking = tickets.reduce((n, t) => n + t.items.filter((i) => i.status === "preparando").length, 0);

  return (
    <div className="min-h-dvh bg-slate-100">
      <header className="sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
        {(isManager || isAdmin || modules.includes("comandas")) && (
          <Link href="/admin/comandas" className="grid size-10 place-items-center rounded-xl text-slate-500 hover:bg-slate-100" aria-label="Volver al panel"><ArrowLeft className="size-5" /></Link>
        )}
        <div className={`grid size-11 place-items-center rounded-2xl ${station === "cocina" ? "bg-brand text-white" : "bg-mint text-white"}`}><Icon className="size-6" /></div>
        <div className="mr-auto">
          <h1 className="text-xl font-bold leading-tight">{title}</h1>
          <p className="text-sm text-slate-500">
            <b className="text-slate-800">{pending}</b> por empezar · <b className="text-slate-800">{cooking}</b> en preparación
          </p>
        </div>
        <button type="button" onClick={() => setStock(true)} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-white px-3 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50">
          <PackageX className="size-4" /> Agotados
        </button>
        {modules.includes(other) && (
          <Link href={`/admin/${other}`} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-white px-3 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50">
            {other === "bar" ? <Wine className="size-4" /> : <ChefHat className="size-4" />} {other === "bar" ? "Bar" : "Cocina"}
          </Link>
        )}
        <LiveStatus online={online} sound={sound} setSound={setSound} />
        <button type="button" onClick={() => sb.auth.signOut({ scope: "local" })} title={staffName ? `Salir (${staffName})` : "Salir"} className="inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-slate-500 hover:bg-slate-100">
          <LogOut className="size-4" /> <span className="hidden sm:inline">Salir</span>
        </button>
      </header>

      {!ready ? (
        <div className="grid place-items-center py-32 text-slate-400"><LoaderCircle className="size-10 animate-spin" /></div>
      ) : tickets.length === 0 ? (
        <div className="grid place-items-center px-6 py-32 text-center">
          <div>
            <div className="mx-auto grid size-20 place-items-center rounded-full bg-white text-emerald-500 shadow-sm"><Check className="size-10" /></div>
            <p className="mt-5 text-2xl font-bold text-slate-800">Todo al día</p>
            <p className="mt-1 text-slate-500">Los pedidos nuevos aparecerán aquí al instante.</p>
          </div>
        </div>
      ) : (
        <main className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-3 2xl:grid-cols-4">
          {tickets.map(({ order, items }) => (
            <Ticket
              key={order.id}
              order={order}
              items={items}
              table={tables.get(order.table_id)?.label ?? "?"}
              area={tables.get(order.table_id)?.area ?? ""}
              now={now}
              onItem={(i) => NEXT[i.status] && setItems([i], NEXT[i.status]!)}
              onStart={() => setItems(items.filter((i) => i.status === "pendiente"), "preparando")}
              onReady={() => setItems(items.filter((i) => i.status !== "listo"), "listo")}
            />
          ))}
        </main>
      )}

      {done.length > 0 && (
        <footer className="sticky bottom-0 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
            <span className="shrink-0 text-xs font-semibold text-slate-500">Listos recientes</span>
            {done.map(({ order, item }) => (
              <button key={item.id} type="button" onClick={() => setItems([item], "preparando")} title="Volver a preparación" className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-sm text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100">
                <Check className="size-3.5" /> {tables.get(order.table_id)?.label} · {item.qty}× {item.name} <RotateCcw className="size-3.5 opacity-60" />
              </button>
            ))}
          </div>
        </footer>
      )}

      <StockModal open={stock} onClose={() => setStock(false)} station={station} />
    </div>
  );
}

function Ticket({ order, items, table, area, now, onItem, onStart, onReady }: {
  order: LiveOrder; items: OrderItem[]; table: string; area: string; now: number;
  onItem: (i: OrderItem) => void; onStart: () => void; onReady: () => void;
}) {
  const min = minutesSince(order.confirmed_at ?? order.created_at, now);
  const tone = ageTone(min);
  const anyPending = items.some((i) => i.status === "pendiente");
  return (
    <article className={`flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ${tone.ring}`}>
      <div className={`h-1.5 ${tone.bar}`} />
      <header className="flex items-start justify-between gap-3 border-b border-dashed border-slate-200 px-4 py-3">
        <div className="min-w-0">
          <p className="text-2xl font-extrabold leading-none tracking-tight">Mesa {table}</p>
          <p className="mt-1 truncate text-sm text-slate-500">{area} · #{order.number}{order.customer_name ? ` · ${order.customer_name}` : ""}</p>
        </div>
        <div className="text-right">
          <p className={`text-2xl font-extrabold tabular-nums leading-none ${tone.text}`}>{min}<span className="text-sm font-bold"> min</span></p>
          <p className="mt-1 text-xs text-slate-400">{timeOf(order.created_at)}</p>
        </div>
      </header>
      {order.note && (
        <p className="flex gap-2 bg-yellow-50 px-4 py-2 text-sm font-medium text-yellow-900"><StickyNote className="mt-0.5 size-4 shrink-0" />{order.note}</p>
      )}
      <ul className="flex-1 divide-y divide-slate-100">
        {items.map((i) => (
          <li key={i.id}>
            <button type="button" onClick={() => onItem(i)} disabled={i.status === "listo"} className="flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-slate-50 disabled:cursor-default">
              <span className={`grid size-9 shrink-0 place-items-center rounded-xl text-lg font-extrabold ${i.status === "listo" ? "bg-emerald-100 text-emerald-700" : i.status === "preparando" ? "bg-amber-100 text-amber-800" : "bg-slate-900 text-white"}`}>{i.qty}</span>
              <span className="min-w-0 flex-1">
                <span className={`block text-lg font-semibold leading-snug ${i.status === "listo" ? "text-slate-400 line-through" : ""}`}>{i.name}</span>
                {i.options?.length > 0 && <span className="block text-sm font-medium text-brand-700">{optionsText(i.options)}</span>}
                {i.note && <span className="mt-1 inline-block rounded-md bg-yellow-100 px-2 py-0.5 text-sm font-semibold text-yellow-900">{i.note}</span>}
              </span>
              <span className={`mt-1 shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${i.status === "listo" ? "bg-emerald-50 text-emerald-700" : i.status === "preparando" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-500"}`}>
                {i.status === "listo" ? "Listo" : i.status === "preparando" ? "Preparando" : "Nuevo"}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <footer className="grid grid-cols-2 gap-2 border-t border-slate-100 p-3">
        <button type="button" onClick={onStart} disabled={!anyPending} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-amber-100 text-base font-bold text-amber-900 transition hover:bg-amber-200 disabled:opacity-40">
          <Flame className="size-5" /> Empezar
        </button>
        <button type="button" onClick={onReady} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-500 text-base font-bold text-white transition hover:bg-emerald-600">
          <Check className="size-5" /> Listo
        </button>
      </footer>
    </article>
  );
}

type StockItem = { id: string; name: string; is_available: boolean; menu_categories: { name: string; station: Station; menus: { name: string } } };

/** Marcar platos o bebidas como agotados: desaparecen del menú del cliente al instante */
function StockModal({ open, onClose, station }: { open: boolean; onClose: () => void; station: Station }) {
  const { sb, toast } = useAdmin();
  const [items, setItems] = useState<StockItem[] | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    if (!open) return;
    sb.from("menu_items")
      .select("id, name, is_available, menu_categories!inner(name, station, menus!inner(name))")
      .eq("menu_categories.station", station)
      .order("name")
      .then(({ data, error }) => {
        if (error) toast(error.message, "error");
        setItems((data as unknown as StockItem[]) ?? []);
      });
  }, [open, sb, station, toast]);

  const toggle = async (i: StockItem) => {
    const { error } = await sb.rpc("set_item_available", { p_item: i.id, p_available: !i.is_available });
    if (error) return toast(error.hint || error.message, "error");
    setItems((list) => list?.map((x) => (x.id === i.id ? { ...x, is_available: !x.is_available } : x)) ?? null);
    toast(i.is_available ? `“${i.name}” marcado como agotado` : `“${i.name}” disponible de nuevo`);
  };

  const t = q.trim().toLowerCase();
  const shown = (items ?? []).filter((i) => !t || i.name.toLowerCase().includes(t));
  const out = shown.filter((i) => !i.is_available);

  return (
    <Modal open={open} onClose={onClose} title="Platos agotados">
      <p className="mb-3 text-sm text-slate-500">Toque un plato para marcarlo como agotado. Desaparece del menú de los clientes al instante.</p>
      <label className="relative mb-4 block">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
        <input className={`${inputCls} pl-9`} placeholder="Buscar…" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      {!items ? (
        <div className="grid place-items-center py-10 text-slate-400"><LoaderCircle className="size-6 animate-spin" /></div>
      ) : (
        <>
          {out.length > 0 && <p className="mb-2 text-xs font-semibold text-rose-600">{out.length} agotado{out.length === 1 ? "" : "s"}</p>}
          <ul className="grid gap-2 sm:grid-cols-2">
            {[...out, ...shown.filter((i) => i.is_available)].map((i) => (
              <li key={i.id}>
                <button type="button" onClick={() => toggle(i)} className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left ring-1 transition ${i.is_available ? "bg-white ring-slate-200 hover:bg-slate-50" : "bg-rose-50 ring-rose-200"}`}>
                  <span className="min-w-0">
                    <span className={`block truncate font-medium ${i.is_available ? "" : "text-rose-700"}`}>{i.name}</span>
                    <span className="block truncate text-xs text-slate-400">{i.menu_categories.menus.name} · {i.menu_categories.name}</span>
                  </span>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${i.is_available ? "bg-emerald-50 text-emerald-700" : "bg-rose-600 text-white"}`}>{i.is_available ? "Hay" : "Agotado"}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </Modal>
  );
}

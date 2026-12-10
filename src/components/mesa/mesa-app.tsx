"use client";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Bell, Check, ChefHat, ChevronRight, CircleAlert, CircleCheck, Clock, HandPlatter, LoaderCircle, Minus, Plus, QrCode, Receipt, Search, ShoppingBag, Sparkles, Trash2, X,
} from "lucide-react";
import { browserClient } from "@/lib/supabase/browser";
import { asset, mediaUrl, slugify } from "@/lib/format";
import { ORDER_STATUS, PAYMENT_LABEL, cs, optionsText, orderError, timeOf, type ChosenOption, type OptionGroup, type OrderStatus, type PaymentMethod } from "@/lib/orders";
import type { MenuCategory, MenuItem, MenuWithCategories } from "@/lib/types";

/* ---------------- Tipos ---------------- */
type Item = MenuItem & { options?: OptionGroup[] };
type TableInfo = { id: string; label: string; area: string; menu_slug: string | null; ordering_enabled: boolean; ordering_note: string | null; name: string; whatsapp: string | null };
type CartLine = { key: string; item_id: string; name: string; image: string | null; unit: number; qty: number; options: ChosenOption[]; note: string };
type StatusItem = { name: string; qty: number; unit_price: number; options: ChosenOption[]; note: string | null; status: string; station: string };
type StatusOrder = { id: string; number: number; status: OrderStatus; total: number; note: string | null; reject_reason: string | null; created_at: string; customer_name: string | null; items: StatusItem[] };
type Status = { session: { id: string; opened_at: string; bill_requested: boolean; total: number } | null; orders: StatusOrder[]; calls: { kind: "mesero" | "cuenta"; created_at: string }[] };

const STEPS: { id: OrderStatus; label: string; Icon: typeof Check }[] = [
  { id: "enviado", label: "Recibido", Icon: Check },
  { id: "confirmado", label: "Confirmado", Icon: CircleCheck },
  { id: "preparando", label: "Preparando", Icon: ChefHat },
  { id: "listo", label: "Listo", Icon: Sparkles },
  { id: "entregado", label: "En su mesa", Icon: HandPlatter },
];
const stepIndex = (s: OrderStatus) => STEPS.findIndex((x) => x.id === s);
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const lineKey = (id: string, opts: ChosenOption[], note: string) => `${id}|${opts.map((o) => `${o.group}:${o.choice}`).join(",")}|${note.trim()}`;

export function MesaApp() {
  const sb = useMemo(() => browserClient(), []);
  const [token, setToken] = useState<string | null>(null);
  const [table, setTable] = useState<TableInfo | null | undefined>(undefined);
  const [menus, setMenus] = useState<MenuWithCategories[]>([]);
  const [menuSlug, setMenuSlug] = useState<string | null>(null);
  const [status, setStatus] = useState<Status | null>(null);
  const [staff, setStaff] = useState(false);
  const [tab, setTab] = useState<"menu" | "pedido">("menu");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [open, setOpen] = useState<Item | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [billOpen, setBillOpen] = useState(false);
  const [toast, setToast] = useState<{ text: string; ok: boolean } | null>(null);
  const [q, setQ] = useState("");
  const [activeCat, setActiveCat] = useState<string | null>(null);

  const say = useCallback((text: string, ok = true) => {
    setToast({ text, ok });
    setTimeout(() => setToast(null), 4200);
  }, []);

  /* ---------- Carga inicial ---------- */
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("t");
    setToken(t);
    if (!t) return setTable(null);
    (async () => {
      const [info, m, role] = await Promise.all([
        sb.rpc("table_info", { p_token: t }),
        sb.from("menus")
          .select("*, menu_categories(*, menu_items(*))")
          .eq("active", true)
          .eq("menu_categories.active", true)
          .order("sort")
          .order("sort", { referencedTable: "menu_categories" })
          .order("sort", { referencedTable: "menu_categories.menu_items" }),
        sb.auth.getSession().then(async ({ data }) => (data.session ? (await sb.rpc("staff_role")).data : null)),
      ]);
      const ti = (info.data as TableInfo | null) ?? null;
      setTable(ti);
      const list = ((m.data as MenuWithCategories[]) ?? []).filter((x) => x.menu_categories.some((c) => c.menu_items.length));
      setMenus(list);
      setMenuSlug(list.find((x) => x.slug === ti?.menu_slug)?.slug ?? list[0]?.slug ?? null);
      setStaff(!!role);
      try {
        const saved = JSON.parse(localStorage.getItem(`carrito-${t}`) ?? "[]");
        if (Array.isArray(saved)) setCart(saved);
      } catch {}
    })();
  }, [sb]);

  /* ---------- Estado de la mesa en vivo ---------- */
  const refresh = useCallback(async () => {
    if (!token) return;
    const { data } = await sb.rpc("table_status", { p_token: token });
    if (data) setStatus(data as Status);
  }, [sb, token]);

  const prevStatuses = useRef<Map<string, OrderStatus>>(new Map());
  useEffect(() => {
    if (!status) return;
    const prev = prevStatuses.current;
    status.orders.forEach((o) => {
      const before = prev.get(o.id);
      if (before && before !== o.status) {
        if (o.status === "listo") say(`¡Su pedido #${o.number} está listo! Ya se lo llevan.`);
        else if (o.status === "confirmado" || o.status === "preparando") say(`Pedido #${o.number}: ${ORDER_STATUS[o.status].label.toLowerCase()}`);
        else if (o.status === "rechazado") say(`Pedido #${o.number} no se pudo aceptar${o.reject_reason ? `: ${o.reject_reason}` : ""}`, false);
        if (navigator.vibrate) navigator.vibrate(120);
      }
    });
    prevStatuses.current = new Map(status.orders.map((o) => [o.id, o.status]));
  }, [status, say]);

  useEffect(() => {
    if (!token || !table) return;
    refresh();
    const ch = sb
      .channel(`mesa-${token}`)
      .on("broadcast", { event: "cambio" }, () => refresh())
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "menu_items" }, (p) => {
        const n = p.new as Item;
        setMenus((list) => list.map((m) => ({ ...m, menu_categories: m.menu_categories.map((c) => ({ ...c, menu_items: c.menu_items.map((i) => (i.id === n.id ? { ...i, ...n } : i)) })) })));
      })
      .subscribe();
    const poll = setInterval(refresh, 15000);
    const vis = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", vis);
    return () => {
      clearInterval(poll);
      document.removeEventListener("visibilitychange", vis);
      sb.removeChannel(ch);
    };
  }, [sb, token, table, refresh]);

  useEffect(() => {
    if (!token) return;
    try { localStorage.setItem(`carrito-${token}`, JSON.stringify(cart)); } catch {}
  }, [cart, token]);

  /* ---------- Menú ---------- */
  const menu = menus.find((m) => m.slug === menuSlug) ?? null;
  const cats: MenuCategory[] = useMemo(() => {
    if (!menu) return [];
    const t = norm(q.trim());
    const base = t ? menus.flatMap((m) => m.menu_categories) : menu.menu_categories;
    return base
      .map((c) => ({ ...c, menu_items: c.menu_items.filter((i) => !t || norm(`${i.name} ${i.description ?? ""} ${c.name}`).includes(t)) }))
      .filter((c) => c.menu_items.length);
  }, [menu, menus, q]);
  const featured = useMemo(() => (menu?.menu_categories ?? []).flatMap((c) => c.menu_items).filter((i) => i.is_featured && i.is_available && i.price != null).slice(0, 8), [menu]);

  useEffect(() => {
    if (tab !== "menu") return;
    const obs = new IntersectionObserver(
      (es) => {
        const v = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (v) setActiveCat(v.target.getAttribute("data-cat"));
      },
      { rootMargin: "-130px 0px -65% 0px" },
    );
    document.querySelectorAll("[data-cat]").forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [cats, tab]);

  useEffect(() => {
    document.querySelector(`[data-chip="${activeCat}"]`)?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [activeCat]);

  /* ---------- Carrito ---------- */
  const count = cart.reduce((n, l) => n + l.qty, 0);
  const total = cart.reduce((n, l) => n + l.qty * l.unit, 0);
  const addLine = (l: Omit<CartLine, "key">) => {
    const key = lineKey(l.item_id, l.options, l.note);
    setCart((c) => (c.some((x) => x.key === key) ? c.map((x) => (x.key === key ? { ...x, qty: Math.min(20, x.qty + l.qty) } : x)) : [...c, { ...l, key }]));
    say(`${l.qty}× ${l.name} agregado`);
  };
  const setQty = (key: string, qty: number) => setCart((c) => (qty <= 0 ? c.filter((x) => x.key !== key) : c.map((x) => (x.key === key ? { ...x, qty: Math.min(20, qty) } : x))));

  const quickAdd = (i: Item) => {
    if ((i.options ?? []).length) return setOpen(i);
    addLine({ item_id: i.id, name: i.name, image: i.image, unit: Number(i.price), qty: 1, options: [], note: "" });
  };

  /* ---------- Enviar ---------- */
  const [sending, setSending] = useState(false);
  const send = async (name: string, note: string) => {
    if (!token || !cart.length) return;
    setSending(true);
    const { data, error } = await sb.rpc("place_order", {
      p_token: token,
      p_items: cart.map((l) => ({ id: l.item_id, qty: l.qty, note: l.note || null, options: l.options })),
      p_note: note || null,
      p_name: name || null,
    });
    setSending(false);
    if (error) return say(orderError(error), false);
    const r = data as { number: number; status: OrderStatus };
    setCart([]);
    setCartOpen(false);
    setTab("pedido");
    window.scrollTo({ top: 0 });
    say(r.status === "enviado" ? `¡Pedido #${r.number} enviado! Lo confirmamos en un momento.` : `¡Pedido #${r.number} enviado a cocina!`);
    try { if (name) localStorage.setItem("mi-nombre", name); } catch {}
    refresh();
  };

  const callStaff = async (kind: "mesero" | "cuenta", payment?: PaymentMethod) => {
    if (!token) return;
    const { data, error } = await sb.rpc("call_staff", { p_token: token, p_kind: kind, p_payment: payment ?? null });
    if (error) return say(orderError(error), false);
    const already = (data as { already?: boolean })?.already;
    say(kind === "cuenta" ? (already ? "Ya pidió la cuenta. Se la llevamos enseguida." : "Listo, le llevamos la cuenta.") : already ? "El mesero ya fue avisado, viene en camino." : "Avisamos al mesero. Viene en camino.");
    setBillOpen(false);
    refresh();
  };

  /* ---------- Pantallas especiales ---------- */
  if (table === undefined) return <div className="grid min-h-dvh place-items-center"><LoaderCircle className="size-9 animate-spin text-brand" /></div>;
  if (table === null)
    return (
      <div className="grid min-h-dvh place-items-center p-6 text-center">
        <div className="max-w-sm">
          <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-brand-50 text-brand"><QrCode className="size-8" /></div>
          <h1 className="mt-5 text-2xl font-bold">Código no válido</h1>
          <p className="mt-2 text-slate-500">Este código QR ya no está activo. Pida ayuda al mesero o vea nuestro menú.</p>
          <a href={asset("/menu/")} className="mt-6 inline-flex min-h-12 items-center rounded-2xl bg-brand px-6 font-semibold text-white">Ver el menú</a>
        </div>
      </div>
    );

  const orders = status?.orders ?? [];
  const activeOrders = orders.filter((o) => !["entregado", "rechazado", "cancelado"].includes(o.status)).length;
  const waiterCalled = status?.calls.some((c) => c.kind === "mesero");
  const canOrder = table.ordering_enabled || staff;

  return (
    <div className="mx-auto min-h-dvh max-w-2xl bg-white pb-32 shadow-sm sm:my-0">
      {/* Encabezado */}
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/95 px-4 pb-3 pt-[max(.75rem,env(safe-area-inset-top))] backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-24 shrink-0 place-items-center rounded-xl bg-slate-900 px-2">
            <Image src={asset("/brand/logo.webp")} alt="Mi Choza" width={694} height={183} className="h-auto w-full" priority />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-lg font-extrabold leading-tight">Mesa {table.label}</p>
            <p className="truncate text-xs text-slate-500">{table.area}{staff ? " · modo mesero" : ""}</p>
          </div>
          <button type="button" onClick={() => callStaff("mesero")} className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition ${waiterCalled ? "bg-mint-50 text-teal-700 ring-1 ring-teal-200" : "bg-slate-900 text-white active:scale-95"}`}>
            <Bell className={`size-4 ${waiterCalled ? "animate-bounce" : ""}`} /> {waiterCalled ? "En camino" : "Mesero"}
          </button>
        </div>
        <div className="mt-3 grid grid-cols-2 rounded-2xl bg-slate-100 p-1 text-sm font-semibold">
          <button type="button" onClick={() => setTab("menu")} className={`min-h-10 rounded-xl transition ${tab === "menu" ? "bg-white shadow-sm" : "text-slate-500"}`}>Menú</button>
          <button type="button" onClick={() => setTab("pedido")} className={`relative min-h-10 rounded-xl transition ${tab === "pedido" ? "bg-white shadow-sm" : "text-slate-500"}`}>
            Mi cuenta
            {activeOrders > 0 && <span className="absolute right-3 top-1/2 grid size-5 -translate-y-1/2 place-items-center rounded-full bg-brand text-[11px] text-white">{activeOrders}</span>}
          </button>
        </div>
      </header>

      {tab === "menu" ? (
        <>
          {/* Selector de menú, aviso y búsqueda */}
          <div className="px-4 pt-4">
            {!canOrder && <Notice tone="amber" text="En este momento los pedidos desde el celular están pausados. Puede ver el menú y llamar al mesero." />}
            {table.ordering_note && <Notice tone="mint" text={table.ordering_note} />}
            {menus.length > 1 && !q && (
              <div className="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4">
                {menus.map((m) => (
                  <button key={m.id} type="button" onClick={() => { setMenuSlug(m.slug); window.scrollTo({ top: 0 }); }} className={`shrink-0 rounded-2xl px-4 py-2.5 text-sm font-semibold transition ${m.slug === menuSlug ? "bg-brand text-white shadow-md shadow-brand/25" : "bg-slate-100 text-slate-600"}`}>
                    {m.name}
                  </button>
                ))}
              </div>
            )}
            <label className="relative block">
              <span className="sr-only">Buscar en el menú</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar plato o bebida…" className="w-full rounded-2xl border-0 bg-slate-100 py-3 pl-11 pr-4 text-base placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand/40" />
            </label>
          </div>

          {/* Categorías */}
          <nav className="no-scrollbar sticky top-[124px] z-20 mt-3 flex gap-2 overflow-x-auto border-b border-slate-100 bg-white/95 px-4 py-2.5 backdrop-blur">
            {cats.map((c) => (
              <a key={c.id} data-chip={c.id} href={`#c-${slugify(c.name)}-${c.id.slice(0, 4)}`} className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${activeCat === c.id ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}>
                {c.name}
              </a>
            ))}
          </nav>

          {/* Recomendados */}
          {!q && featured.length > 0 && (
            <section className="pt-5">
              <h2 className="px-4 text-lg font-bold">Recomendados de la casa</h2>
              <div className="no-scrollbar mt-3 flex snap-x gap-3 overflow-x-auto px-4 pb-1">
                {featured.map((i) => (
                  <button key={i.id} type="button" onClick={() => setOpen(i)} className="w-40 shrink-0 snap-start text-left">
                    <div className="relative aspect-square overflow-hidden rounded-2xl bg-slate-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {i.image ? <img src={mediaUrl(i.image)} alt="" loading="lazy" className="size-full object-cover" /> : <div className="grid size-full place-items-center text-slate-300"><ChefHat className="size-10" /></div>}
                      {canOrder && <span className="absolute bottom-2 right-2 grid size-9 place-items-center rounded-full bg-white text-slate-900 shadow-md"><Plus className="size-5" /></span>}
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm font-semibold leading-snug">{i.name}</p>
                    <p className="text-sm font-bold text-brand-700">{cs(i.price)}</p>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Platos */}
          {cats.length === 0 ? (
            <p className="px-6 py-16 text-center text-slate-500">No encontramos “{q}”. Pruebe con otra palabra.</p>
          ) : (
            cats.map((c) => (
              <section key={c.id} id={`c-${slugify(c.name)}-${c.id.slice(0, 4)}`} data-cat={c.id} className="scroll-mt-[190px] px-4 pt-6">
                <h2 className="text-xl font-bold">{c.name}</h2>
                {c.note && <p className="mt-0.5 text-sm text-slate-500">{c.note}</p>}
                <ul className="mt-2 divide-y divide-slate-100">
                  {c.menu_items.map((raw) => {
                    const i = raw as Item;
                    const orderable = canOrder && i.is_available && i.price != null;
                    const inCart = cart.filter((l) => l.item_id === i.id).reduce((n, l) => n + l.qty, 0);
                    return (
                      <li key={i.id}>
                        <button type="button" disabled={!i.is_available} onClick={() => (i.price != null ? setOpen(i) : undefined)} className="flex w-full gap-3 py-4 text-left disabled:opacity-50">
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold leading-snug">
                              {inCart > 0 && <span className="mr-1.5 inline-grid size-5 place-items-center rounded-md bg-brand text-xs font-bold text-white">{inCart}</span>}
                              {i.name}
                            </p>
                            {i.description && <p className="mt-1 line-clamp-2 text-sm text-slate-500">{i.description}</p>}
                            <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm">
                              {i.price != null ? <span className="font-bold">{cs(i.price)}</span> : <span className="font-medium text-slate-500">{i.price_label ?? "Pregunte al mesero"}</span>}
                              {!i.is_available && <span className="rounded-full bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-600">Agotado</span>}
                              {i.is_featured && i.is_available && <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">Recomendado</span>}
                            </p>
                          </div>
                          <div className="relative shrink-0">
                            {i.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={mediaUrl(i.image)} alt="" loading="lazy" className="size-24 rounded-2xl object-cover" />
                            ) : <div className="size-12" />}
                            {orderable && (
                              <span
                                role="button"
                                tabIndex={0}
                                aria-label={`Agregar ${i.name}`}
                                onClick={(e) => { e.stopPropagation(); quickAdd(i); }}
                                onKeyDown={(e) => { if (e.key === "Enter") { e.stopPropagation(); quickAdd(i); } }}
                                className={`absolute grid size-10 place-items-center rounded-full bg-white text-slate-900 shadow-lg ring-1 ring-slate-200 transition active:scale-90 ${i.image ? "-bottom-2 -right-2" : "bottom-1 right-1"}`}
                              >
                                <Plus className="size-5" />
                              </span>
                            )}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))
          )}
          <p className="px-6 pt-10 text-center text-xs text-slate-400">Precios en córdobas. Los platos sin precio se piden directamente al mesero.</p>
        </>
      ) : (
        <OrdersView status={status} onBill={() => setBillOpen(true)} onMenu={() => setTab("menu")} onWaiter={() => callStaff("mesero")} />
      )}

      {/* Barra del carrito */}
      {count > 0 && !cartOpen && (
        <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-2xl px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button type="button" onClick={() => setCartOpen(true)} className="flex min-h-14 w-full items-center gap-3 rounded-2xl bg-brand px-5 text-white shadow-xl shadow-brand/30 transition active:scale-[.98]">
            <span className="grid size-8 place-items-center rounded-full bg-white/20 text-sm font-bold">{count}</span>
            <span className="flex-1 text-left font-semibold">Ver mi pedido</span>
            <span className="font-bold tabular-nums">{cs(total)}</span>
          </button>
        </div>
      )}

      {open && <ItemSheet item={open} canOrder={canOrder} onClose={() => setOpen(null)} onAdd={(l) => { addLine(l); setOpen(null); }} />}
      {cartOpen && <CartSheet cart={cart} total={total} sending={sending} onQty={setQty} onClose={() => setCartOpen(false)} onSend={send} />}
      {billOpen && <BillSheet status={status} onClose={() => setBillOpen(false)} onRequest={(m) => callStaff("cuenta", m)} />}

      {toast && (
        <div className="pointer-events-none fixed inset-x-0 top-[max(1rem,env(safe-area-inset-top))] z-[70] flex justify-center px-4">
          <div className={`flex max-w-md items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium text-white shadow-xl ${toast.ok ? "bg-slate-900" : "bg-rose-600"}`}>
            {toast.ok ? <CircleCheck className="size-5 shrink-0 text-emerald-400" /> : <CircleAlert className="size-5 shrink-0" />}
            {toast.text}
          </div>
        </div>
      )}
    </div>
  );
}

function Notice({ text, tone }: { text: string; tone: "amber" | "mint" }) {
  return <p className={`mb-3 rounded-2xl px-4 py-3 text-sm ${tone === "amber" ? "bg-amber-50 text-amber-900" : "bg-mint-50 text-teal-900"}`}>{text}</p>;
}

/* ---------------- Hoja inferior genérica ---------------- */
function Sheet({ onClose, children, footer, label }: { onClose: () => void; children: React.ReactNode; footer?: React.ReactNode; label: string }) {
  useEffect(() => {
    document.body.style.overflow = "hidden";
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", k);
    };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-[2px] sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={label} className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:max-w-lg sm:rounded-[28px]">
        <div className="relative flex-1 overflow-y-auto">
          <button type="button" onClick={onClose} aria-label="Cerrar" className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full bg-white/90 shadow-md backdrop-blur"><X className="size-5" /></button>
          {children}
        </div>
        {footer && <div className="border-t border-slate-100 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">{footer}</div>}
      </div>
    </div>
  );
}

/* ---------------- Detalle de plato ---------------- */
function ItemSheet({ item, canOrder, onClose, onAdd }: { item: Item; canOrder: boolean; onClose: () => void; onAdd: (l: Omit<CartLine, "key">) => void }) {
  const groups = item.options ?? [];
  const [sel, setSel] = useState<Record<string, string[]>>({});
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const extra = groups.reduce((n, g) => n + g.choices.filter((c) => sel[g.name]?.includes(c.name)).reduce((m, c) => m + Number(c.price ?? 0), 0), 0);
  const unit = Number(item.price ?? 0) + extra;

  const toggle = (g: OptionGroup, choice: string) => {
    setErr(null);
    setSel((s) => {
      const cur = s[g.name] ?? [];
      const max = Math.max(1, g.max ?? 1);
      if (max === 1) return { ...s, [g.name]: [choice] };
      if (cur.includes(choice)) return { ...s, [g.name]: cur.filter((x) => x !== choice) };
      if (cur.length >= max) return s;
      return { ...s, [g.name]: [...cur, choice] };
    });
  };

  const add = () => {
    const missing = groups.find((g) => g.required && !(sel[g.name]?.length));
    if (missing) return setErr(`Elija “${missing.name}”.`);
    const options: ChosenOption[] = groups.flatMap((g) => g.choices.filter((c) => sel[g.name]?.includes(c.name)).map((c) => ({ group: g.name, choice: c.name, price: Number(c.price ?? 0) })));
    onAdd({ item_id: item.id, name: item.name, image: item.image, unit, qty, options, note: note.trim() });
  };

  return (
    <Sheet onClose={onClose} label={item.name}
      footer={canOrder && item.is_available && item.price != null ? (
        <div className="flex items-center gap-3">
          <Stepper value={qty} onChange={setQty} />
          <button type="button" onClick={add} className="flex min-h-14 flex-1 items-center justify-between rounded-2xl bg-brand px-5 font-semibold text-white shadow-lg shadow-brand/25 active:scale-[.98]">
            <span>Agregar</span><span className="tabular-nums">{cs(unit * qty)}</span>
          </button>
        </div>
      ) : (
        <p className="py-2 text-center text-sm text-slate-500">{!item.is_available ? "Agotado por hoy." : "Pídalo directamente al mesero."}</p>
      )}>
      {item.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={mediaUrl(item.image)} alt="" className="aspect-[4/3] w-full object-cover" />
      ) : <div className="h-14" />}
      <div className="px-5 pb-5 pt-4">
        <h2 className="pr-10 text-2xl font-bold leading-tight">{item.name}</h2>
        {item.description && <p className="mt-2 text-slate-600">{item.description}</p>}
        <p className="mt-2 text-lg font-bold">{item.price != null ? cs(item.price) : item.price_label}</p>

        {groups.map((g) => {
          const max = Math.max(1, g.max ?? 1);
          return (
            <fieldset key={g.name} className="mt-6">
              <legend className="flex w-full items-center justify-between gap-2">
                <span className="font-bold">{g.name}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${g.required ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-500"}`}>{g.required ? "Obligatorio" : "Opcional"}{max > 1 ? ` · hasta ${max}` : ""}</span>
              </legend>
              <div className="mt-2 divide-y divide-slate-100 rounded-2xl ring-1 ring-slate-200">
                {g.choices.map((c) => {
                  const on = sel[g.name]?.includes(c.name) ?? false;
                  return (
                    <button key={c.name} type="button" onClick={() => toggle(g, c.name)} className="flex min-h-12 w-full items-center gap-3 px-4 text-left">
                      <span className={`grid size-5 shrink-0 place-items-center border-2 transition ${max === 1 ? "rounded-full" : "rounded-md"} ${on ? "border-brand bg-brand text-white" : "border-slate-300"}`}>{on && <Check className="size-3" strokeWidth={3} />}</span>
                      <span className="flex-1">{c.name}</span>
                      {Number(c.price ?? 0) > 0 && <span className="text-sm text-slate-500">+{cs(c.price)}</span>}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          );
        })}

        {canOrder && item.is_available && item.price != null && (
          <label className="mt-6 block">
            <span className="font-bold">Instrucciones especiales</span>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} rows={2} placeholder="Ej.: sin cebolla, salsa aparte" className="mt-2 w-full rounded-2xl border-0 bg-slate-100 px-4 py-3 text-base placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand/40" />
          </label>
        )}
        {err && <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">{err}</p>}
      </div>
    </Sheet>
  );
}

function Stepper({ value, onChange, small }: { value: number; onChange: (n: number) => void; small?: boolean }) {
  const s = small ? "size-8" : "size-11";
  return (
    <div className="flex items-center gap-1 rounded-full bg-slate-100 p-1">
      <button type="button" aria-label="Menos" onClick={() => onChange(Math.max(small ? 0 : 1, value - 1))} className={`grid ${s} place-items-center rounded-full bg-white shadow-sm`}>{small && value === 1 ? <Trash2 className="size-4 text-rose-500" /> : <Minus className="size-4" />}</button>
      <span className="w-7 text-center font-bold tabular-nums">{value}</span>
      <button type="button" aria-label="Más" onClick={() => onChange(Math.min(20, value + 1))} className={`grid ${s} place-items-center rounded-full bg-white shadow-sm`}><Plus className="size-4" /></button>
    </div>
  );
}

/* ---------------- Carrito ---------------- */
function CartSheet({ cart, total, sending, onQty, onClose, onSend }: { cart: CartLine[]; total: number; sending: boolean; onQty: (k: string, n: number) => void; onClose: () => void; onSend: (name: string, note: string) => void }) {
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  useEffect(() => {
    try { setName(localStorage.getItem("mi-nombre") ?? ""); } catch {}
  }, []);
  return (
    <Sheet onClose={onClose} label="Su pedido"
      footer={
        <button type="button" disabled={sending || !cart.length} onClick={() => onSend(name.trim(), note.trim())} className="flex min-h-14 w-full items-center justify-between rounded-2xl bg-brand px-5 font-semibold text-white shadow-lg shadow-brand/25 disabled:opacity-60">
          <span className="flex items-center gap-2">{sending ? <LoaderCircle className="size-5 animate-spin" /> : <ChefHat className="size-5" />} Enviar pedido a cocina</span>
          <span className="tabular-nums">{cs(total)}</span>
        </button>
      }>
      <div className="px-5 pb-5 pt-5">
        <h2 className="text-2xl font-bold">Su pedido</h2>
        <p className="text-sm text-slate-500">Revise antes de enviar. Puede pedir más después.</p>
        {cart.length === 0 ? (
          <p className="py-10 text-center text-slate-500">Aún no ha agregado nada.</p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {cart.map((l) => (
              <li key={l.key} className="flex items-center gap-3 py-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {l.image ? <img src={mediaUrl(l.image)} alt="" className="size-14 shrink-0 rounded-xl object-cover" /> : <div className="grid size-14 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-300"><ShoppingBag className="size-6" /></div>}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold leading-snug">{l.name}</p>
                  {l.options.length > 0 && <p className="text-xs text-slate-500">{optionsText(l.options)}</p>}
                  {l.note && <p className="text-xs italic text-slate-500">“{l.note}”</p>}
                  <p className="mt-0.5 text-sm font-bold tabular-nums">{cs(l.unit * l.qty)}</p>
                </div>
                <Stepper small value={l.qty} onChange={(n) => onQty(l.key, n)} />
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4 grid gap-3">
          <label className="block">
            <span className="text-sm font-semibold">Su nombre <span className="font-normal text-slate-400">(opcional)</span></span>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Para saber de quién es el pedido" className="mt-1.5 w-full rounded-2xl border-0 bg-slate-100 px-4 py-3 text-base placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand/40" />
          </label>
          <label className="block">
            <span className="text-sm font-semibold">Nota para la cocina <span className="font-normal text-slate-400">(opcional)</span></span>
            <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} placeholder="Ej.: traer todo junto, es un cumpleaños" className="mt-1.5 w-full rounded-2xl border-0 bg-slate-100 px-4 py-3 text-base placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand/40" />
          </label>
        </div>
      </div>
    </Sheet>
  );
}

/* ---------------- Mis pedidos ---------------- */
function OrdersView({ status, onBill, onMenu, onWaiter }: { status: Status | null; onBill: () => void; onMenu: () => void; onWaiter: () => void }) {
  if (!status) return <div className="grid place-items-center py-24"><LoaderCircle className="size-8 animate-spin text-brand" /></div>;
  if (!status.session || status.orders.length === 0)
    return (
      <div className="px-6 py-20 text-center">
        <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-brand-50 text-brand"><Receipt className="size-8" /></div>
        <h2 className="mt-5 text-xl font-bold">Todavía no hay pedidos</h2>
        <p className="mt-1 text-slate-500">Elija sus platos en el menú y envíelos directo a la cocina.</p>
        <button type="button" onClick={onMenu} className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-2xl bg-brand px-6 font-semibold text-white">Ver el menú <ChevronRight className="size-4" /></button>
      </div>
    );
  const billCalled = status.session.bill_requested || status.calls.some((c) => c.kind === "cuenta");
  return (
    <div className="space-y-4 px-4 pt-5">
      {status.orders.map((o) => {
        const idx = stepIndex(o.status);
        const failed = o.status === "rechazado" || o.status === "cancelado";
        return (
          <article key={o.id} className="overflow-hidden rounded-3xl bg-white ring-1 ring-slate-200">
            <header className="flex items-center justify-between gap-3 px-4 pt-4">
              <div>
                <p className="font-bold">Pedido #{o.number}</p>
                <p className="flex items-center gap-1 text-xs text-slate-500"><Clock className="size-3" /> {timeOf(o.created_at)}{o.customer_name ? ` · ${o.customer_name}` : ""}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${ORDER_STATUS[o.status].tone}`}>{ORDER_STATUS[o.status].label}</span>
            </header>
            {failed ? (
              <p className="mx-4 mt-3 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{o.reject_reason ?? "Este pedido fue cancelado."}</p>
            ) : (
              <ol className="mt-4 flex items-start px-3">
                {STEPS.map((s, n) => {
                  const done = n <= idx;
                  const current = n === idx;
                  return (
                    <li key={s.id} className="flex flex-1 flex-col items-center text-center">
                      <div className="flex w-full items-center">
                        <span className={`h-0.5 flex-1 ${n === 0 ? "opacity-0" : done ? "bg-brand" : "bg-slate-200"}`} />
                        <span className={`grid size-8 shrink-0 place-items-center rounded-full transition ${done ? "bg-brand text-white" : "bg-slate-100 text-slate-400"} ${current ? "ring-4 ring-brand/20" : ""}`}><s.Icon className="size-4" /></span>
                        <span className={`h-0.5 flex-1 ${n === STEPS.length - 1 ? "opacity-0" : n < idx ? "bg-brand" : "bg-slate-200"}`} />
                      </div>
                      <span className={`mt-1.5 text-[11px] leading-tight ${current ? "font-bold text-slate-900" : "text-slate-400"}`}>{s.label}</span>
                    </li>
                  );
                })}
              </ol>
            )}
            <ul className="mt-3 space-y-1.5 border-t border-slate-100 px-4 py-3 text-sm">
              {o.items.map((i, n) => (
                <li key={n} className={`flex justify-between gap-3 ${i.status === "cancelado" ? "text-slate-400 line-through" : ""}`}>
                  <span>
                    <b className="tabular-nums">{i.qty}×</b> {i.name}
                    {i.options?.length > 0 && <span className="block text-xs text-slate-500">{optionsText(i.options)}</span>}
                    {!failed && i.status === "listo" && <span className="ml-1.5 rounded-full bg-emerald-50 px-1.5 text-[11px] font-semibold text-emerald-700">listo</span>}
                  </span>
                  <span className="shrink-0 tabular-nums text-slate-500">{cs(i.qty * i.unit_price)}</span>
                </li>
              ))}
            </ul>
          </article>
        );
      })}

      <div className="rounded-3xl bg-slate-900 p-5 text-white">
        <div className="flex items-center justify-between">
          <span className="text-white/70">Total de la mesa</span>
          <span className="text-2xl font-extrabold tabular-nums">{cs(status.session.total)}</span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" onClick={onWaiter} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-white/10 font-semibold"><Bell className="size-4" /> Mesero</button>
          <button type="button" onClick={onBill} disabled={billCalled} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-brand font-semibold disabled:bg-mint">
            {billCalled ? <><Check className="size-4" /> Cuenta pedida</> : <><Receipt className="size-4" /> Pedir la cuenta</>}
          </button>
        </div>
      </div>
      <button type="button" onClick={onMenu} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-slate-100 font-semibold text-slate-700"><Plus className="size-4" /> Pedir algo más</button>
    </div>
  );
}

/* ---------------- Pedir la cuenta ---------------- */
function BillSheet({ status, onClose, onRequest }: { status: Status | null; onClose: () => void; onRequest: (m: PaymentMethod) => void }) {
  const [m, setM] = useState<PaymentMethod>("efectivo");
  return (
    <Sheet onClose={onClose} label="Pedir la cuenta"
      footer={<button type="button" onClick={() => onRequest(m)} className="min-h-14 w-full rounded-2xl bg-brand font-semibold text-white shadow-lg shadow-brand/25">Pedir la cuenta · {cs(status?.session?.total)}</button>}>
      <div className="px-5 pb-5 pt-5">
        <h2 className="text-2xl font-bold">¿Cómo desea pagar?</h2>
        <p className="text-sm text-slate-500">Le llevamos la cuenta a la mesa.</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {(["efectivo", "tarjeta", "transferencia", "mixto"] as PaymentMethod[]).map((x) => (
            <button key={x} type="button" onClick={() => setM(x)} className={`min-h-14 rounded-2xl font-semibold ring-1 transition ${m === x ? "bg-brand-50 text-brand-700 ring-2 ring-brand" : "ring-slate-200"}`}>{PAYMENT_LABEL[x]}</button>
          ))}
        </div>
        <p className="mt-4 text-xs text-slate-500">El mesero le llevará la cuenta detallada para pagar en la mesa.</p>
      </div>
    </Sheet>
  );
}

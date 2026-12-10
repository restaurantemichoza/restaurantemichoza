"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Bell, Check, CheckCheck, ClipboardList, HandPlatter, PlusCircle, Receipt, StickyNote, Wallet, X } from "lucide-react";
import { useAdmin } from "@/components/admin/admin-context";
import { LiveStatus, useLiveOrders, useNewIds, useNow, useSoundPref, type LiveOrder } from "@/components/admin/live-orders";
import { Button, Empty, Modal, PageHeader, Spinner, inputCls } from "@/components/admin/ui";
import { ORDER_STATUS, PAYMENT_LABEL, beep, cs, minutesSince, optionsText, tableUrl, timeOf, type DiningTable } from "@/lib/orders";

const REASONS = ["No hay nadie en esa mesa", "Plato agotado", "Pedido duplicado", "La cocina ya cerró"];

export default function ComandasPage() {
  const { sb } = useAdmin();
  const { data, ready, online, act } = useLiveOrders();
  const [sound, setSound] = useSoundPref("comandas");
  const [reject, setReject] = useState<LiveOrder | null>(null);
  const [reason, setReason] = useState("");
  const [tableOpen, setTableOpen] = useState<DiningTable | null>(null);
  const now = useNow();

  const tables = useMemo(() => new Map(data.tables.map((t) => [t.id, t])), [data.tables]);
  const toConfirm = data.orders.filter((o) => o.status === "enviado");
  const ready_ = data.orders.filter((o) => o.status === "listo");
  const inKitchen = data.orders.filter((o) => o.status === "confirmado" || o.status === "preparando");

  useNewIds(toConfirm.map((o) => o.id), ready, () => sound && beep("nuevo"));
  useNewIds(data.calls.map((c) => c.id), ready, () => sound && beep("llamada"));
  useNewIds(ready_.map((o) => o.id), ready, () => sound && beep("listo"));

  const setOrder = (o: LiveOrder, status: string, extra: Record<string, string> = {}, ok?: string) =>
    act(() => sb.from("orders").update({ status, ...extra }).eq("id", o.id), ok);

  const label = (id: string) => tables.get(id)?.label ?? "?";

  if (!ready) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Comandas"
        description="Pedidos de las mesas en tiempo real. Confirme los nuevos y lleve a la mesa lo que esté listo."
        actions={<LiveStatus online={online} sound={sound} setSound={setSound} />}
      />

      {/* Llamadas */}
      {data.calls.length > 0 && (
        <section className="mb-6 grid gap-2 md:grid-cols-2">
          {data.calls.map((c) => (
            <div key={c.id} className={`flex flex-wrap items-center gap-3 rounded-2xl p-3 pr-2 shadow-sm ring-1 ${c.kind === "cuenta" ? "bg-violet-50 ring-violet-200" : "bg-brand-50 ring-brand-200"}`}>
              <div className={`grid size-11 shrink-0 place-items-center rounded-xl text-white ${c.kind === "cuenta" ? "bg-violet-500" : "bg-brand"} animate-pulse`}>
                {c.kind === "cuenta" ? <Receipt className="size-5" /> : <Bell className="size-5" />}
              </div>
              <div className="min-w-[11rem] flex-1">
                <p className="font-bold">Mesa {label(c.table_id)} · {c.kind === "cuenta" ? "pide la cuenta" : "llama al mesero"}</p>
                <p className="text-sm text-slate-500">
                  hace {minutesSince(c.created_at, now)} min{c.payment_method ? ` · pagará con ${PAYMENT_LABEL[c.payment_method].toLowerCase()}` : ""}
                </p>
              </div>
              {c.kind === "cuenta" && (
                <Link href="/admin/caja" className="grid size-10 place-items-center rounded-xl text-violet-700 hover:bg-violet-100" aria-label="Ir a caja"><Wallet className="size-5" /></Link>
              )}
              <Button variant="secondary" className="!min-h-10" onClick={() => act(() => sb.from("service_calls").update({ status: "atendida" }).eq("id", c.id), "Marcado como atendido")}>
                <Check className="size-4" /> Atendido
              </Button>
            </div>
          ))}
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Por confirmar */}
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
            <span className="grid size-7 place-items-center rounded-full bg-sky-500 text-sm text-white">{toConfirm.length}</span> Por confirmar
          </h2>
          {toConfirm.length === 0 ? (
            <Empty title="No hay pedidos por confirmar">Cuando un cliente pida desde su mesa, aparecerá aquí con un sonido.</Empty>
          ) : (
            <div className="space-y-3">
              {toConfirm.map((o) => (
                <OrderCard key={o.id} order={o} table={label(o.table_id)} area={tables.get(o.table_id)?.area} now={now} highlight>
                  <Button variant="secondary" className="flex-1 !text-rose-600" onClick={() => { setReject(o); setReason(""); }}><X className="size-4" /> Rechazar</Button>
                  <Button className="flex-[2]" onClick={() => setOrder(o, "confirmado", {}, `Pedido #${o.number} enviado a cocina y bar`)}><Check className="size-4" /> Confirmar y enviar</Button>
                </OrderCard>
              ))}
            </div>
          )}
        </section>

        {/* Listos para llevar */}
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
            <span className="grid size-7 place-items-center rounded-full bg-emerald-500 text-sm text-white">{ready_.length}</span> Listos para llevar
          </h2>
          {ready_.length === 0 ? (
            <Empty title="Nada listo todavía">Cuando cocina o bar terminen un pedido, aparecerá aquí.</Empty>
          ) : (
            <div className="space-y-3">
              {ready_.map((o) => (
                <OrderCard key={o.id} order={o} table={label(o.table_id)} area={tables.get(o.table_id)?.area} now={now}>
                  <Button className="w-full !bg-emerald-500 hover:!bg-emerald-600" onClick={() => setOrder(o, "entregado", {}, `Pedido #${o.number} entregado`)}><HandPlatter className="size-4" /> Entregado en la mesa</Button>
                </OrderCard>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* En preparación */}
      {inKitchen.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-lg font-bold">En cocina y bar <span className="font-normal text-slate-400">({inKitchen.length})</span></h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {inKitchen.map((o) => (
              <OrderCard key={o.id} order={o} table={label(o.table_id)} area={tables.get(o.table_id)?.area} now={now} compact />
            ))}
          </div>
        </section>
      )}

      {/* Mapa de mesas */}
      <section className="mt-10">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-lg font-bold">Mesas</h2>
          <div className="flex flex-wrap gap-3 text-xs text-slate-500">
            <Legend c="bg-white ring-1 ring-slate-200" t="Libre" /><Legend c="bg-indigo-500" t="Ocupada" /><Legend c="bg-sky-500" t="Pedido nuevo" /><Legend c="bg-emerald-500" t="Listo" /><Legend c="bg-violet-500" t="Pide la cuenta" />
          </div>
        </div>
        {data.tables.length === 0 ? (
          <Empty title="Aún no hay mesas">Créelas en <Link href="/admin/mesas" className="font-semibold text-brand underline">Mesas y códigos QR</Link> para empezar a recibir pedidos.</Empty>
        ) : (
          <TableMap data={data} onOpen={setTableOpen} />
        )}
      </section>

      {/* Rechazar */}
      <Modal open={!!reject} onClose={() => setReject(null)} title={`Rechazar pedido #${reject?.number ?? ""}`}
        footer={<><Button variant="secondary" onClick={() => setReject(null)}>Volver</Button><Button variant="danger" onClick={async () => { if (reject && (await setOrder(reject, "rechazado", { reject_reason: reason || "Rechazado por el personal" }, "Pedido rechazado"))) setReject(null); }}>Rechazar pedido</Button></>}>
        <p className="mb-3 text-sm text-slate-500">El cliente verá el motivo en su celular.</p>
        <div className="mb-3 flex flex-wrap gap-2">
          {REASONS.map((r) => (
            <button key={r} type="button" onClick={() => setReason(r)} className={`rounded-full px-3 py-1.5 text-sm ring-1 ${reason === r ? "bg-slate-900 text-white ring-slate-900" : "bg-white ring-slate-200 hover:bg-slate-50"}`}>{r}</button>
          ))}
        </div>
        <input className={inputCls} value={reason} maxLength={200} onChange={(e) => setReason(e.target.value)} placeholder="Otro motivo…" />
      </Modal>

      {/* Detalle de mesa */}
      <TableDrawer table={tableOpen} data={data} onClose={() => setTableOpen(null)} />
    </div>
  );
}

function Legend({ c, t }: { c: string; t: string }) {
  return <span className="inline-flex items-center gap-1.5"><span className={`size-3 rounded ${c}`} />{t}</span>;
}

function OrderCard({ order, table, area, now, children, highlight, compact }: { order: LiveOrder; table: string; area?: string; now: number; children?: React.ReactNode; highlight?: boolean; compact?: boolean }) {
  const st = ORDER_STATUS[order.status];
  const items = order.order_items.filter((i) => i.status !== "cancelado");
  return (
    <article className={`rounded-2xl bg-white p-4 shadow-sm ring-1 ${highlight ? "ring-sky-200" : "ring-slate-200"}`}>
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="text-lg font-bold leading-tight">Mesa {table} <span className="text-sm font-normal text-slate-400">#{order.number}</span></p>
          <p className="text-sm text-slate-500">{area}{order.customer_name ? ` · ${order.customer_name}` : ""} · {timeOf(order.created_at)} ({minutesSince(order.created_at, now)} min){order.source === "mesero" ? " · tomado por mesero" : ""}</p>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${st.tone}`}>{st.label}</span>
      </header>
      {order.note && <p className="mt-3 flex gap-2 rounded-xl bg-yellow-50 px-3 py-2 text-sm text-yellow-900"><StickyNote className="mt-0.5 size-4 shrink-0" />{order.note}</p>}
      <ul className={`mt-3 space-y-1.5 ${compact ? "text-sm" : ""}`}>
        {items.map((i) => (
          <li key={i.id} className="flex items-start gap-2">
            <span className="min-w-7 rounded-md bg-slate-100 px-1.5 text-center font-bold tabular-nums">{i.qty}</span>
            <span className="min-w-0 flex-1">
              <span className="font-medium">{i.name}</span>
              {i.options?.length > 0 && <span className="block text-xs text-brand-700">{optionsText(i.options)}</span>}
              {i.note && <span className="block text-xs font-semibold text-yellow-800">“{i.note}”</span>}
            </span>
            {compact ? (
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${i.status === "listo" ? "bg-emerald-50 text-emerald-700" : i.status === "preparando" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-500"}`}>{i.station === "bar" ? "Bar" : "Cocina"} · {i.status === "listo" ? "listo" : i.status === "preparando" ? "preparando" : "en cola"}</span>
            ) : (
              <span className="shrink-0 text-sm tabular-nums text-slate-500">{cs(i.qty * i.unit_price)}</span>
            )}
          </li>
        ))}
      </ul>
      {!compact && <p className="mt-3 flex justify-between border-t border-slate-100 pt-3 font-bold"><span>Total</span><span className="tabular-nums">{cs(order.total)}</span></p>}
      {children && <div className="mt-3 flex gap-2">{children}</div>}
    </article>
  );
}

type Data = ReturnType<typeof useLiveOrders>["data"];

function tableState(t: DiningTable, data: Data) {
  const sess = data.sessions.find((s) => s.table_id === t.id);
  const orders = sess ? data.orders.filter((o) => o.session_id === sess.id) : [];
  const calls = data.calls.filter((c) => c.table_id === t.id);
  const total = orders.filter((o) => !["rechazado", "cancelado"].includes(o.status)).reduce((n, o) => n + Number(o.total), 0);
  let tone = "bg-white text-slate-700 ring-1 ring-slate-200";
  let note = "Libre";
  if (sess) { tone = "bg-indigo-500 text-white"; note = cs(total); }
  if (orders.some((o) => o.status === "listo")) { tone = "bg-emerald-500 text-white"; note = "Listo"; }
  if (orders.some((o) => o.status === "enviado")) { tone = "bg-sky-500 text-white"; note = "Pedido nuevo"; }
  if (sess?.bill_requested || calls.some((c) => c.kind === "cuenta")) { tone = "bg-violet-500 text-white"; note = "Cuenta"; }
  return { sess, orders, calls, total, tone, note, calling: calls.some((c) => c.kind === "mesero") };
}

function TableMap({ data, onOpen }: { data: Data; onOpen: (t: DiningTable) => void }) {
  const areas = [...new Set(data.tables.filter((t) => t.active).map((t) => t.area))];
  return (
    <div className="space-y-5">
      {areas.map((a) => (
        <div key={a}>
          <p className="mb-2 text-sm font-semibold text-slate-500">{a}</p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-8">
            {data.tables.filter((t) => t.active && t.area === a).map((t) => {
              const s = tableState(t, data);
              return (
                <button key={t.id} type="button" onClick={() => onOpen(t)} className={`relative aspect-square rounded-2xl p-2 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${s.tone}`}>
                  {s.calling && <span className="absolute right-1.5 top-1.5 grid size-6 animate-bounce place-items-center rounded-full bg-brand text-white shadow"><Bell className="size-3.5" /></span>}
                  <span className="flex h-full flex-col items-center justify-center">
                    <span className="text-2xl font-extrabold leading-none">{t.label}</span>
                    <span className="mt-1 text-[11px] font-medium opacity-80">{s.note}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function TableDrawer({ table, data, onClose }: { table: DiningTable | null; data: Data; onClose: () => void }) {
  if (!table) return null;
  const s = tableState(table, data);
  return (
    <Modal open onClose={onClose} title={`Mesa ${table.label} · ${table.area}`}
      footer={<>
        <a href={tableUrl(table.token)} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-slate-800 shadow-sm ring-1 ring-slate-300 hover:bg-slate-50"><PlusCircle className="size-4" /> Tomar pedido</a>
        {s.sess && <Link href="/admin/caja" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-600"><Wallet className="size-4" /> Cobrar {cs(s.total)}</Link>}
      </>}>
      {!s.sess ? (
        <Empty title="Mesa libre">Use “Tomar pedido” para pedir por un cliente que no tiene celular. Los pedidos del mesero llegan confirmados directo a cocina y bar.</Empty>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-slate-500">Cuenta abierta desde las {timeOf(s.sess.opened_at)} · {s.orders.length} pedido{s.orders.length === 1 ? "" : "s"}</p>
          {s.orders.map((o) => (
            <div key={o.id} className="rounded-xl bg-white p-3 ring-1 ring-slate-200">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold">#{o.number} · {timeOf(o.created_at)}</p>
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${ORDER_STATUS[o.status].tone}`}>{ORDER_STATUS[o.status].label}</span>
              </div>
              <ul className="mt-2 space-y-1 text-sm">
                {o.order_items.map((i) => (
                  <li key={i.id} className={`flex justify-between gap-2 ${i.status === "cancelado" ? "text-slate-400 line-through" : ""}`}>
                    <span>{i.qty}× {i.name}{i.options?.length ? ` (${optionsText(i.options)})` : ""}</span>
                    <span className="tabular-nums">{cs(i.qty * i.unit_price)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className="flex justify-between rounded-xl bg-slate-900 px-4 py-3 font-bold text-white"><span>Total de la mesa</span><span className="tabular-nums">{cs(s.total)}</span></p>
          {s.calls.length > 0 && <p className="flex items-center gap-2 text-sm text-brand-700"><CheckCheck className="size-4" /> Tiene {s.calls.length} solicitud(es) pendiente(s) arriba.</p>}
        </div>
      )}
      <p className="mt-4 flex items-center gap-2 text-xs text-slate-400"><ClipboardList className="size-3.5" /> “Tomar pedido” abre el menú de esta mesa en otra pestaña.</p>
    </Modal>
  );
}

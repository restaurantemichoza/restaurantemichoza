"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Banknote, CreditCard, Printer, Receipt, Shuffle, Smartphone } from "lucide-react";
import { useAdmin } from "@/components/admin/admin-context";
import { LiveStatus, useLiveOrders, useNewIds, useSoundPref } from "@/components/admin/live-orders";
import { Button, Empty, Modal, PageHeader, Spinner, inputCls } from "@/components/admin/ui";
import { PAYMENT_LABEL, beep, cs, optionsText, timeOf, type PaymentMethod, type TableSession } from "@/lib/orders";

const METHODS: { id: PaymentMethod; Icon: typeof Banknote }[] = [
  { id: "efectivo", Icon: Banknote },
  { id: "tarjeta", Icon: CreditCard },
  { id: "transferencia", Icon: Smartphone },
  { id: "mixto", Icon: Shuffle },
];

type Line = { key: string; name: string; detail: string; qty: number; total: number };
type Closed = TableSession & { dining_tables: { label: string; area: string } | null };

/** Inicio del día de hoy en Nicaragua, en ISO */
function todayStart() {
  const d = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Managua" }));
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T00:00:00-06:00`;
}

export default function CajaPage() {
  const { sb, toast } = useAdmin();
  const { data, ready, online, reload } = useLiveOrders();
  const [sound, setSound] = useSoundPref("caja");
  const [pay, setPay] = useState<{ session: TableSession; method: PaymentMethod } | null>(null);
  const [cash, setCash] = useState("");
  const [busy, setBusy] = useState(false);
  const [closed, setClosed] = useState<Closed[]>([]);
  const [print, setPrint] = useState<string | null>(null);

  const loadClosed = useCallback(async () => {
    const { data: rows } = await sb
      .from("table_sessions")
      .select("*, dining_tables(label, area)")
      .eq("status", "cerrada")
      .gte("closed_at", todayStart())
      .order("closed_at", { ascending: false });
    setClosed((rows as Closed[]) ?? []);
  }, [sb]);
  useEffect(() => { loadClosed(); }, [loadClosed]);

  useNewIds(data.calls.filter((c) => c.kind === "cuenta").map((c) => c.id), ready, () => sound && beep("llamada"));

  const tables = useMemo(() => new Map(data.tables.map((t) => [t.id, t])), [data.tables]);

  const bills = useMemo(
    () =>
      data.sessions
        .map((s) => {
          const orders = data.orders.filter((o) => o.session_id === s.id && !["rechazado", "cancelado"].includes(o.status));
          const map = new Map<string, Line>();
          orders.filter((o) => o.status !== "enviado").forEach((o) =>
            o.order_items.filter((i) => i.status !== "cancelado").forEach((i) => {
              const detail = optionsText(i.options);
              const key = `${i.name}|${detail}|${i.unit_price}`;
              const cur = map.get(key) ?? { key, name: i.name, detail, qty: 0, total: 0 };
              cur.qty += i.qty;
              cur.total += i.qty * Number(i.unit_price);
              map.set(key, cur);
            }),
          );
          const call = data.calls.find((c) => c.session_id === s.id && c.kind === "cuenta");
          const pending = orders.filter((o) => o.status === "enviado").length;
          return { s, lines: [...map.values()], total: orders.filter((o) => o.status !== "enviado").reduce((n, o) => n + Number(o.total), 0), call, pending, table: tables.get(s.table_id) };
        })
        .sort((a, b) => Number(!!b.s.bill_requested) - Number(!!a.s.bill_requested) || a.s.opened_at.localeCompare(b.s.opened_at)),
    [data, tables],
  );

  const shift = useMemo(() => {
    const by = new Map<string, number>();
    closed.forEach((c) => by.set(c.payment_method ?? "—", (by.get(c.payment_method ?? "—") ?? 0) + Number(c.total ?? 0)));
    return { total: closed.reduce((n, c) => n + Number(c.total ?? 0), 0), by: [...by.entries()] };
  }, [closed]);

  const current = pay ? bills.find((b) => b.s.id === pay.session.id) : null;
  const change = Number(cash) - (current?.total ?? 0);

  const confirm = async () => {
    if (!pay) return;
    setBusy(true);
    const { error } = await sb.rpc("close_session", { p_session: pay.session.id, p_payment: pay.method });
    setBusy(false);
    if (error) return toast(error.hint || error.message, "error");
    toast(`Mesa ${tables.get(pay.session.table_id)?.label} cobrada · ${PAYMENT_LABEL[pay.method]}`);
    setPay(null);
    setCash("");
    reload();
    loadClosed();
  };

  const doPrint = (id: string) => {
    setPrint(id);
    setTimeout(() => {
      window.print();
      setPrint(null);
    }, 50);
  };

  if (!ready) return <Spinner />;

  return (
    <div>
      <PageHeader title="Caja" description="Cuentas abiertas de cada mesa. Cobre y cierre la mesa para que quede libre." actions={<LiveStatus online={online} sound={sound} setSound={setSound} />} />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Mesas abiertas" value={String(bills.length)} />
        <Stat label="Por cobrar" value={cs(bills.reduce((n, b) => n + b.total, 0))} />
        <Stat label="Cobrado hoy" value={cs(shift.total)} accent />
        <Stat label="Cuentas cerradas hoy" value={String(closed.length)} />
      </div>

      {bills.length === 0 ? (
        <Empty title="No hay cuentas abiertas">Las mesas aparecen aquí desde su primer pedido.</Empty>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {bills.map((b) => (
            <article key={b.s.id} className={`flex flex-col rounded-2xl bg-white shadow-sm ring-1 ${b.s.bill_requested ? "ring-2 ring-violet-400" : "ring-slate-200"} ${print && print !== b.s.id ? "print:hidden" : ""}`} data-print={print === b.s.id ? "1" : undefined}>
              <header className="flex items-start justify-between gap-3 border-b border-dashed border-slate-200 p-4">
                <div>
                  <p className="text-xl font-extrabold">Mesa {b.table?.label}</p>
                  <p className="text-sm text-slate-500">{b.table?.area} · desde las {timeOf(b.s.opened_at)}</p>
                </div>
                {b.s.bill_requested && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-2.5 py-1 text-xs font-bold text-violet-700">
                    <Receipt className="size-3.5" /> Pide la cuenta{b.call?.payment_method ? ` · ${PAYMENT_LABEL[b.call.payment_method]}` : ""}
                  </span>
                )}
              </header>
              <ul className="flex-1 space-y-1.5 p-4 text-sm">
                {b.lines.map((l) => (
                  <li key={l.key} className="flex justify-between gap-3">
                    <span><b className="tabular-nums">{l.qty}×</b> {l.name}{l.detail && <span className="block text-xs text-slate-400">{l.detail}</span>}</span>
                    <span className="shrink-0 tabular-nums">{cs(l.total)}</span>
                  </li>
                ))}
                {b.lines.length === 0 && <li className="text-slate-400">Sin platos confirmados.</li>}
              </ul>
              {b.pending > 0 && <p className="mx-4 mb-2 rounded-lg bg-sky-50 px-3 py-2 text-xs text-sky-700">{b.pending} pedido(s) por confirmar no se cobran hasta que comandas los confirme.</p>}
              <div className="flex items-center justify-between bg-slate-900 px-4 py-3 text-white">
                <span className="font-semibold">Total</span>
                <span className="text-2xl font-extrabold tabular-nums">{cs(b.total)}</span>
              </div>
              <div className="grid grid-cols-4 gap-2 p-3 print:hidden">
                {METHODS.map(({ id, Icon }) => (
                  <button key={id} type="button" onClick={() => { setPay({ session: b.s, method: id }); setCash(""); }} className="flex flex-col items-center gap-1 rounded-xl bg-slate-50 px-1 py-2.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:bg-brand-50 hover:text-brand-700 hover:ring-brand-200">
                    <Icon className="size-5" /> {id === "transferencia" ? "Transf." : PAYMENT_LABEL[id]}
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => doPrint(b.s.id)} className="mx-3 mb-3 inline-flex items-center justify-center gap-2 rounded-xl py-2 text-sm font-medium text-slate-500 hover:bg-slate-50 print:hidden"><Printer className="size-4" /> Imprimir pre-cuenta</button>
            </article>
          ))}
        </div>
      )}

      {/* Cierre del turno */}
      <section className="mt-10 print:hidden">
        <h2 className="mb-3 text-lg font-bold">Cobrado hoy</h2>
        {closed.length === 0 ? (
          <p className="text-sm text-slate-500">Todavía no hay cuentas cerradas hoy.</p>
        ) : (
          <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
            <div className="flex flex-wrap gap-2 border-b border-slate-100 p-4">
              {shift.by.map(([m, v]) => (
                <span key={m} className="rounded-full bg-slate-100 px-3 py-1 text-sm"><b>{PAYMENT_LABEL[m as PaymentMethod] ?? m}:</b> {cs(v)}</span>
              ))}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs text-slate-500"><tr><th className="px-4 py-2">Hora</th><th className="px-4 py-2">Mesa</th><th className="px-4 py-2">Pago</th><th className="px-4 py-2 text-right">Total</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {closed.map((c) => (
                    <tr key={c.id}><td className="px-4 py-2 tabular-nums">{c.closed_at ? timeOf(c.closed_at) : ""}</td><td className="px-4 py-2">{c.dining_tables?.label} <span className="text-slate-400">· {c.dining_tables?.area}</span></td><td className="px-4 py-2">{c.payment_method ? PAYMENT_LABEL[c.payment_method] : ""}</td><td className="px-4 py-2 text-right font-semibold tabular-nums">{cs(c.total)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      <Modal open={!!pay} onClose={() => setPay(null)} title={`Cobrar mesa ${pay ? tables.get(pay.session.table_id)?.label : ""}`}
        footer={<><Button variant="secondary" onClick={() => setPay(null)}>Cancelar</Button><Button loading={busy} onClick={confirm}>Cobrar y cerrar mesa</Button></>}>
        {pay && current && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-slate-900 p-5 text-center text-white">
              <p className="text-sm opacity-70">Total a cobrar</p>
              <p className="text-4xl font-extrabold tabular-nums">{cs(current.total)}</p>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {METHODS.map(({ id, Icon }) => (
                <button key={id} type="button" onClick={() => setPay({ ...pay, method: id })} className={`flex flex-col items-center gap-1 rounded-xl px-1 py-3 text-xs font-semibold ring-1 ${pay.method === id ? "bg-brand text-white ring-brand" : "bg-white text-slate-700 ring-slate-200"}`}>
                  <Icon className="size-5" /> {PAYMENT_LABEL[id]}
                </button>
              ))}
            </div>
            {pay.method === "efectivo" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block"><span className="mb-1.5 block text-sm font-medium text-slate-700">Recibido (C$)</span>
                  <input className={inputCls} type="number" inputMode="decimal" min={0} value={cash} onChange={(e) => setCash(e.target.value)} placeholder={String(current.total)} />
                </label>
                <div className={`rounded-xl p-3 ${change >= 0 ? "bg-emerald-50 text-emerald-800" : "bg-slate-50 text-slate-500"}`}>
                  <p className="text-sm">Vuelto</p>
                  <p className="text-2xl font-extrabold tabular-nums">{cash ? cs(Math.max(0, change)) : "—"}</p>
                </div>
              </div>
            )}
            <p className="text-xs text-slate-500">Al cobrar, los pedidos se marcan como entregados, las solicitudes se cierran y el QR de la mesa queda listo para los próximos clientes.</p>
          </div>
        )}
      </Modal>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`rounded-2xl p-4 shadow-sm ring-1 ${accent ? "bg-brand text-white ring-brand" : "bg-white ring-slate-200"}`}>
      <p className={`text-sm ${accent ? "text-white/80" : "text-slate-500"}`}>{label}</p>
      <p className="mt-1 text-2xl font-extrabold tabular-nums">{value}</p>
    </div>
  );
}

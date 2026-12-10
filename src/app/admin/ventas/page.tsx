"use client";
import { useCallback, useEffect, useState } from "react";
import { useAdmin } from "@/components/admin/admin-context";
import { Empty, PageHeader, Spinner, inputCls } from "@/components/admin/ui";
import { PAYMENT_LABEL, cs, type PaymentMethod } from "@/lib/orders";

type Report = {
  totals: { sales: number; orders: number; tables: number; qr_orders: number; avg_ticket: number; avg_prep_min: number | null; rejected: number };
  top_items: { name: string; qty: number; sales: number }[];
  by_area: { area: string; sales: number; orders: number }[];
  by_hour: { hour: number; orders: number; sales: number }[];
  by_payment: { method: PaymentMethod | null; sales: number; tables: number }[];
  by_station: { station: string; avg_min: number | null; qty: number }[];
};

const today = () => {
  const d = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Managua" }));
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
const shift = (iso: string, days: number) => {
  const [y, m, d] = iso.split("-").map(Number);
  const x = new Date(Date.UTC(y, m - 1, d + days));
  return x.toISOString().slice(0, 10);
};
const hourLabel = (h: number) => `${h % 12 === 0 ? 12 : h % 12}${h < 12 ? "a" : "p"}`;

export default function VentasPage() {
  const { sb, toast } = useAdmin();
  const [range, setRange] = useState(() => ({ from: today(), to: today() }));
  const [r, setR] = useState<Report | null>(null);

  const load = useCallback(async () => {
    setR(null);
    const { data, error } = await sb.rpc("sales_report", { p_from: range.from, p_to: range.to });
    if (error) return toast(error.hint || error.message, "error");
    setR(data as Report);
  }, [sb, range, toast]);
  useEffect(() => { load(); }, [load]);

  const presets: [string, () => { from: string; to: string }][] = [
    ["Hoy", () => ({ from: today(), to: today() })],
    ["Ayer", () => ({ from: shift(today(), -1), to: shift(today(), -1) })],
    ["7 días", () => ({ from: shift(today(), -6), to: today() })],
    ["30 días", () => ({ from: shift(today(), -29), to: today() })],
  ];

  const maxHour = Math.max(1, ...(r?.by_hour ?? []).map((h) => Number(h.sales)));
  const maxItem = Math.max(1, ...(r?.top_items ?? []).map((i) => i.qty));
  const maxArea = Math.max(1, ...(r?.by_area ?? []).map((a) => Number(a.sales)));
  const qrShare = r && r.totals.orders ? Math.round((r.totals.qr_orders / r.totals.orders) * 100) : 0;

  return (
    <div>
      <PageHeader title="Ventas" description="Lo vendido a través del sistema de pedidos: totales, platos más pedidos, horas pico y tiempos de cocina." />

      <div className="mb-6 flex flex-wrap items-end gap-2">
        {presets.map(([l, f]) => {
          const v = f();
          const on = v.from === range.from && v.to === range.to;
          return <button key={l} type="button" onClick={() => setRange(v)} className={`min-h-10 rounded-full px-4 text-sm font-semibold ring-1 ${on ? "bg-slate-900 text-white ring-slate-900" : "bg-white text-slate-600 ring-slate-200 hover:bg-slate-50"}`}>{l}</button>;
        })}
        <label className="ml-auto flex items-center gap-2 text-sm text-slate-500">Del <input type="date" className={`${inputCls} !w-auto !py-2`} value={range.from} max={range.to} onChange={(e) => e.target.value && setRange({ ...range, from: e.target.value })} /></label>
        <label className="flex items-center gap-2 text-sm text-slate-500">al <input type="date" className={`${inputCls} !w-auto !py-2`} value={range.to} min={range.from} onChange={(e) => e.target.value && setRange({ ...range, to: e.target.value })} /></label>
      </div>

      {!r ? <Spinner /> : r.totals.orders === 0 ? (
        <Empty title="Sin ventas en este periodo">Las ventas aparecen aquí cuando las mesas hacen pedidos por QR o el mesero los toma en el sistema.</Empty>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Kpi label="Ventas" value={cs(r.totals.sales)} big />
            <Kpi label="Ticket promedio por mesa" value={cs(r.totals.avg_ticket)} />
            <Kpi label="Pedidos" value={String(r.totals.orders)} sub={`${qrShare} % por QR · ${r.totals.tables} mesas`} />
            <Kpi label="Tiempo de preparación" value={r.totals.avg_prep_min != null ? `${r.totals.avg_prep_min} min` : "—"} sub={r.totals.rejected ? `${r.totals.rejected} rechazados` : "promedio"} />
          </div>

          <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <h2 className="font-bold">Ventas por hora</h2>
            <p className="mb-4 text-sm text-slate-500">Hora del pedido, hora de Nicaragua.</p>
            <div className="flex h-48 items-end gap-1">
              {Array.from({ length: 24 }, (_, h) => {
                const row = r.by_hour.find((x) => x.hour === h);
                const pct = row ? (Number(row.sales) / maxHour) * 100 : 0;
                return (
                  <div key={h} className="group relative flex h-full min-w-0 flex-1 flex-col justify-end">
                    <div className={`rounded-t-md transition ${row ? "bg-brand group-hover:bg-brand-600" : "bg-slate-100"}`} style={{ height: `${Math.max(pct, 2)}%` }} />
                    {row && <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-2 py-1 text-xs text-white group-hover:block">{hourLabel(h)} · {cs(row.sales)} · {row.orders} ped.</span>}
                    <span className={`mt-1 text-center text-[10px] text-slate-400 ${h % 3 ? "max-sm:invisible" : ""}`}>{hourLabel(h)}</span>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <h2 className="mb-4 font-bold">Platos más pedidos</h2>
              <ul className="space-y-2.5">
                {r.top_items.map((i, n) => (
                  <li key={i.name}>
                    <div className="flex justify-between gap-3 text-sm"><span className="truncate"><b className="mr-1.5 text-slate-400">{n + 1}</b>{i.name}</span><span className="shrink-0 tabular-nums text-slate-500">{i.qty} · {cs(i.sales)}</span></div>
                    <div className="mt-1 h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-mint" style={{ width: `${(i.qty / maxItem) * 100}%` }} /></div>
                  </li>
                ))}
              </ul>
            </section>

            <div className="space-y-6">
              <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                <h2 className="mb-4 font-bold">Por área</h2>
                <ul className="space-y-2.5">
                  {r.by_area.map((a) => (
                    <li key={a.area}>
                      <div className="flex justify-between text-sm"><span>{a.area}</span><span className="tabular-nums text-slate-500">{cs(a.sales)} · {a.orders} ped.</span></div>
                      <div className="mt-1 h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-brand" style={{ width: `${(Number(a.sales) / maxArea) * 100}%` }} /></div>
                    </li>
                  ))}
                </ul>
              </section>
              <section className="grid gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:grid-cols-2">
                <div>
                  <h2 className="mb-3 font-bold">Cobrado por método</h2>
                  {r.by_payment.length === 0 ? <p className="text-sm text-slate-500">Sin cuentas cerradas.</p> : (
                    <ul className="space-y-1.5 text-sm">{r.by_payment.map((p) => <li key={p.method ?? "x"} className="flex justify-between"><span>{p.method ? PAYMENT_LABEL[p.method] : "—"}</span><b className="tabular-nums">{cs(p.sales)}</b></li>)}</ul>
                  )}
                </div>
                <div>
                  <h2 className="mb-3 font-bold">Tiempo por estación</h2>
                  {r.by_station.length === 0 ? <p className="text-sm text-slate-500">Sin datos todavía.</p> : (
                    <ul className="space-y-1.5 text-sm">{r.by_station.map((s) => <li key={s.station} className="flex justify-between"><span className="capitalize">{s.station}</span><b className="tabular-nums">{s.avg_min ?? "—"} min</b></li>)}</ul>
                  )}
                </div>
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Kpi({ label, value, sub, big }: { label: string; value: string; sub?: string; big?: boolean }) {
  return (
    <div className={`rounded-2xl p-4 shadow-sm ring-1 sm:p-5 ${big ? "bg-gradient-to-br from-brand to-[#ff7a59] text-white ring-brand" : "bg-white ring-slate-200"}`}>
      <p className={`text-sm ${big ? "text-white/85" : "text-slate-500"}`}>{label}</p>
      <p className="mt-1 text-2xl font-extrabold tabular-nums sm:text-3xl">{value}</p>
      {sub && <p className={`mt-1 text-xs ${big ? "text-white/80" : "text-slate-400"}`}>{sub}</p>}
    </div>
  );
}

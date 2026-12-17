"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Clock, Globe2, Info, Laptop, Minus, MousePointerClick, RefreshCw, Smartphone, Table2, Tablet, UserPlus, Users } from "lucide-react";
import { useAdmin } from "@/components/admin/admin-context";
import { PageHeader, Spinner } from "@/components/admin/ui";
import { DEVICE_LABEL, pageLabel, useOnline, zoneCountry, type Device } from "@/lib/visits";

type Period = { visits: number; views: number; visitors: number; prev_visits: number };
type Overview = { today: Period; week: Period; month: Period; total_visitors: number; since: string | null };
type Point = { period: string; visits: number; visitors: number; views: number };
type Report = {
  series: Point[];
  totals: { visits: number; visitors: number; views: number; new_visitors: number };
  pages: { path: string; views: number; visitors: number }[];
  sources: { source: string; visits: number }[];
  devices: { device: Device; visits: number }[];
  zones: { tz: string; visits: number }[];
  hours: { hour: number; visits: number }[];
};
type Unit = "day" | "week" | "month";

const UNITS: { id: Unit; label: string; range: string }[] = [
  { id: "day", label: "Por día", range: "Últimos 30 días" },
  { id: "week", label: "Por semana", range: "Últimas 12 semanas" },
  { id: "month", label: "Por mes", range: "Últimos 12 meses" },
];
const DEVICE_ICON: Record<Device, typeof Smartphone> = { movil: Smartphone, tableta: Tablet, computadora: Laptop };
const nf = new Intl.NumberFormat("es-NI");
const parseDay = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("es-NI", o).replace(/\./g, "");
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
function periodLabel(p: string, unit: Unit, long = false) {
  return long ? cap(periodText(p, unit, true)) : periodText(p, unit, false);
}
function periodText(p: string, unit: Unit, long: boolean) {
  const d = parseDay(p);
  if (unit === "day") return long ? fmt(d, { weekday: "long", day: "numeric", month: "long" }) : fmt(d, { day: "numeric", month: "short" });
  if (unit === "week") {
    const end = new Date(d);
    end.setDate(d.getDate() + 6);
    return long ? `Semana del ${fmt(d, { day: "numeric", month: "short" })} al ${fmt(end, { day: "numeric", month: "short" })}` : fmt(d, { day: "numeric", month: "short" });
  }
  return long ? fmt(d, { month: "long", year: "numeric" }) : fmt(d, { month: "short" });
}
const hourLabel = (h: number) => `${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? "a.m." : "p.m."}`;

export default function EstadisticasPage() {
  const { sb, toast } = useAdmin();
  const { online, ready } = useOnline(sb);
  const [ov, setOv] = useState<Overview | null>(null);
  const [unit, setUnit] = useState<Unit>("day");
  const [rep, setRep] = useState<Report | null>(null);
  const [loading, setLoading] = useState(false);
  const [updated, setUpdated] = useState<Date | null>(null);

  const loadOverview = useCallback(async () => {
    const { data, error } = await sb.rpc("visit_overview");
    if (error) return toast(error.hint || error.message, "error");
    setOv(data as Overview);
    setUpdated(new Date());
  }, [sb, toast]);

  const loadReport = useCallback(async (u: Unit) => {
    setLoading(true);
    const { data, error } = await sb.rpc("visit_report", { p_unit: u });
    setLoading(false);
    if (error) return toast(error.hint || error.message, "error");
    setRep(data as Report);
  }, [sb, toast]);

  useEffect(() => { loadOverview(); }, [loadOverview]);
  useEffect(() => { loadReport(unit); }, [loadReport, unit]);
  // Las tarjetas se refrescan solas cada minuto
  useEffect(() => {
    const t = setInterval(() => { loadOverview(); }, 60_000);
    return () => clearInterval(t);
  }, [loadOverview]);

  // Cuando entra alguien nuevo, las tarjetas y el gráfico se actualizan enseguida
  const keys = online.map((o) => o.key).sort().join(",");
  const [seen, setSeen] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (!ready) return;
    const now = keys ? keys.split(",") : [];
    const fresh = now.some((k) => !seen.has(k));
    if (!fresh) return;
    setSeen((s) => new Set([...s, ...now]));
    if (seen.size === 0 && !ov) return; // primera carga: ya se está consultando
    const t = setTimeout(() => { loadOverview(); loadReport(unit); }, 2500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keys, ready]);

  const refresh = () => { loadOverview(); loadReport(unit); };
  const meta = UNITS.find((u) => u.id === unit)!;

  return (
    <div>
      <PageHeader
        title="Estadísticas de visitas"
        description="Cuántas personas visitan la página web, en vivo y por día, semana y mes."
        actions={
          <button type="button" onClick={refresh} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} /> Actualizar
          </button>
        }
      />

      {/* En línea ahora */}
      <LiveNow online={online} ready={ready} />

      {/* Hoy / semana / mes */}
      <div className="mt-4 grid gap-3 sm:grid-cols-3 sm:gap-4">
        <KpiCard title="Hoy" p={ov?.today} compare="que ayer a esta hora" />
        <KpiCard title="Esta semana" p={ov?.week} compare="que la semana pasada a esta altura" />
        <KpiCard title="Este mes" p={ov?.month} compare="que el mes pasado a esta altura" />
      </div>
      <p className="mt-2 text-xs text-slate-500">
        {updated && <>Actualizado a las {updated.toLocaleTimeString("es-NI", { hour: "numeric", minute: "2-digit" })} · se actualiza solo cada minuto. </>}
        {ov?.since && <>Contando desde el {fmt(new Date(ov.since), { day: "numeric", month: "long", year: "numeric" })}.</>}
      </p>

      {/* Gráfico */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">Visitas {meta.label.toLowerCase()}</h2>
            <p className="text-sm text-slate-500">{meta.range}</p>
          </div>
          <div role="tablist" aria-label="Agrupar visitas" className="inline-flex rounded-xl bg-slate-100 p-1">
            {UNITS.map((u) => (
              <button key={u.id} role="tab" aria-selected={unit === u.id} type="button" onClick={() => setUnit(u.id)}
                className={`min-h-9 rounded-lg px-3 text-sm font-semibold transition sm:px-4 ${unit === u.id ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>
                {u.label}
              </button>
            ))}
          </div>
        </div>

        {!rep ? (
          <div className="grid h-64 place-items-center"><Spinner /></div>
        ) : (
          <>
            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <MiniStat Icon={Users} label="Visitas" value={rep.totals.visits} help="Una persona cuenta una vez por día" />
              <MiniStat Icon={UserPlus} label="Personas distintas" value={rep.totals.visitors} help={`${nf.format(rep.totals.new_visitors)} entraron por primera vez`} />
              <MiniStat Icon={MousePointerClick} label="Páginas vistas" value={rep.totals.views} help="Cada página abierta suma una" />
              <MiniStat Icon={Clock} label="Páginas por visita" value={rep.totals.visits ? Math.round((rep.totals.views / rep.totals.visits) * 10) / 10 : 0} help="Promedio por visita" />
            </div>
            <BarChart key={unit} series={rep.series} unit={unit} />
          </>
        )}
      </section>

      {rep && (
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <ListCard title="Páginas más vistas" subtitle={meta.range} empty="Aún no hay páginas vistas."
            rows={rep.pages.map((p) => ({ label: pageLabel(p.path), value: p.views, note: `${nf.format(p.visitors)} ${p.visitors === 1 ? "persona" : "personas"}` }))} unitLabel={["vista", "vistas"]} />
          <ListCard title="¿Cómo llegan a la página?" subtitle="Dónde estaban antes de entrar" empty="Aún no hay visitas."
            rows={rep.sources.map((s) => ({ label: s.source === "Directo" ? "Directo (escribieron la dirección o enlace guardado)" : s.source, value: s.visits }))} unitLabel={["visita", "visitas"]} />
          <ListCard title="Dispositivos" subtitle="Desde qué tipo de aparato" empty="Aún no hay visitas."
            rows={rep.devices.map((d) => ({ label: DEVICE_LABEL[d.device] ?? d.device, value: d.visits, Icon: DEVICE_ICON[d.device] }))} unitLabel={["visita", "visitas"]} />
          <ListCard title="Desde qué país" subtitle="Aproximado, según la hora del teléfono o computadora" empty="Aún no hay visitas." Icon={Globe2}
            rows={mergeZones(rep.zones)} unitLabel={["visita", "visitas"]} />
          <HoursCard hours={rep.hours} subtitle={meta.range} />
          <HelpCard />
        </div>
      )}
    </div>
  );
}

function mergeZones(zones: Report["zones"]) {
  const m = new Map<string, number>();
  for (const z of zones) m.set(zoneCountry(z.tz), (m.get(zoneCountry(z.tz)) ?? 0) + z.visits);
  return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([label, value]) => ({ label, value }));
}

/* ---------- En línea ahora ---------- */
function LiveNow({ online, ready }: { online: ReturnType<typeof useOnline>["online"]; ready: boolean }) {
  const byPage = useMemo(() => {
    const m = new Map<string, number>();
    for (const o of online) m.set(o.path, (m.get(o.path) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [online]);
  const byDevice = useMemo(() => {
    const m = new Map<Device, number>();
    for (const o of online) m.set(o.device, (m.get(o.device) ?? 0) + 1);
    return [...m.entries()];
  }, [online]);
  const n = online.length;

  return (
    <section aria-live="polite" className="overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-700 p-5 text-white shadow-lg shadow-emerald-700/20 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-white/85">
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-white opacity-75" />
              <span className="relative inline-flex size-2.5 rounded-full bg-white" />
            </span>
            En línea ahora · en vivo
          </p>
          <p className="mt-2 flex items-baseline gap-3">
            <span className="text-5xl font-extrabold tabular-nums sm:text-6xl">{ready ? n : "–"}</span>
            <span className="text-lg text-white/90">{n === 1 ? "persona viendo la página" : "personas viendo la página"}</span>
          </p>
        </div>
        {byDevice.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {byDevice.map(([d, c]) => {
              const I = DEVICE_ICON[d];
              return (
                <span key={d} className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-sm font-medium">
                  <I className="size-4" /> {c} {DEVICE_LABEL[d].toLowerCase()}
                </span>
              );
            })}
          </div>
        )}
      </div>
      <div className="mt-4 border-t border-white/20 pt-4">
        {!ready ? (
          <p className="text-sm text-white/85">Conectando…</p>
        ) : n === 0 ? (
          <p className="text-sm text-white/85">Nadie está navegando en este momento. Este número cambia solo, sin recargar, cuando alguien entra o sale.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {byPage.map(([path, c]) => (
              <li key={path} className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-emerald-900">
                {pageLabel(path)} <span className="rounded-md bg-emerald-100 px-1.5 text-xs tabular-nums">{c}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/* ---------- Tarjetas ---------- */
function KpiCard({ title, p, compare }: { title: string; p?: Period; compare: string }) {
  let delta: React.ReactNode = null;
  if (p) {
    const diff = p.visits - p.prev_visits;
    const pct = p.prev_visits ? Math.round((diff / p.prev_visits) * 100) : null;
    const up = diff > 0, same = diff === 0;
    const I = same ? Minus : up ? ArrowUpRight : ArrowDownRight;
    const tone = same ? "bg-slate-100 text-slate-600" : up ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700";
    const text = same ? "Igual" : pct === null ? `${up ? "+" : ""}${nf.format(diff)}` : `${up ? "+" : ""}${pct}%`;
    delta = (
      <p className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
        <span className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-semibold ${tone}`}><I className="size-3.5" />{text}</span>
        {compare} ({nf.format(p.prev_visits)})
      </p>
    );
  }
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <p className="text-sm font-semibold text-slate-500">{title}</p>
      <p className="mt-2 text-4xl font-extrabold tabular-nums text-slate-900">{p ? nf.format(p.visits) : "–"}</p>
      <p className="text-sm text-slate-600">{p ? `${p.visits === 1 ? "visita" : "visitas"} · ${nf.format(p.views)} ${p.views === 1 ? "página vista" : "páginas vistas"}` : "visitas"}</p>
      {delta}
    </div>
  );
}

function MiniStat({ Icon, label, value, help }: { Icon: typeof Users; label: string; value: number; help: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500"><Icon className="size-3.5" />{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">{nf.format(value)}</p>
      <p className="text-[11px] leading-snug text-slate-500">{help}</p>
    </div>
  );
}

/* ---------- Gráfico de barras (una sola serie: visitas) ---------- */
function BarChart({ series, unit }: { series: Point[]; unit: Unit }) {
  const [active, setActive] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const max = Math.max(...series.map((s) => s.visits), 0);
  const top = niceMax(max);
  const ticks = [0, top / 2, top];
  const last = series.length - 1;
  const every = unit === "day" ? 5 : unit === "week" ? 2 : 1;
  const shown = active ?? last;
  const sel = series[shown];

  return (
    <div className="mt-6">
      <div className="mb-5 flex min-h-12 flex-wrap items-end justify-between gap-2">
        {sel && (
          <div>
            <p className="text-sm font-semibold text-slate-800">{periodLabel(sel.period, unit, true)}{shown === last && <span className="ml-1.5 rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-500">en curso</span>}</p>
            <p className="text-sm text-slate-600"><b className="text-slate-900 tabular-nums">{nf.format(sel.visits)}</b> {sel.visits === 1 ? "visita" : "visitas"} · {nf.format(sel.visitors)} {sel.visitors === 1 ? "persona" : "personas"} · {nf.format(sel.views)} {sel.views === 1 ? "página vista" : "páginas vistas"}</p>
          </div>
        )}
        <button type="button" onClick={() => setTable((v) => !v)} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800">
          <Table2 className="size-3.5" /> {table ? "Ver gráfico" : "Ver como tabla"}
        </button>
      </div>

      {table ? (
        <div className="max-h-80 overflow-auto rounded-xl border border-slate-200">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-slate-50 text-left text-xs text-slate-500">
              <tr><th className="px-3 py-2 font-semibold">Periodo</th><th className="px-3 py-2 text-right font-semibold">Visitas</th><th className="px-3 py-2 text-right font-semibold">Personas</th><th className="px-3 py-2 text-right font-semibold">Páginas vistas</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[...series].reverse().map((s) => (
                <tr key={s.period}><td className="px-3 py-2">{periodLabel(s.period, unit, true)}</td><td className="px-3 py-2 text-right font-semibold tabular-nums">{nf.format(s.visits)}</td><td className="px-3 py-2 text-right tabular-nums">{nf.format(s.visitors)}</td><td className="px-3 py-2 text-right tabular-nums">{nf.format(s.views)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex gap-2 pt-2">
          {/* eje Y */}
          <div className="relative h-56 w-7 shrink-0 text-right text-[11px] tabular-nums text-slate-400 sm:h-64">
            {ticks.map((t) => (
              <span key={t} className="absolute right-0 -translate-y-1/2" style={{ bottom: `${(t / top) * 100}%` }}>{nf.format(t)}</span>
            ))}
          </div>
          <div className="min-w-0 flex-1">
            <div className="relative h-56 sm:h-64" onMouseLeave={() => setActive(null)}>
              {ticks.map((t) => (
                <div key={t} className={`absolute inset-x-0 border-t ${t === 0 ? "border-slate-300" : "border-dashed border-slate-200"}`} style={{ bottom: `${(t / top) * 100}%` }} />
              ))}
              <div className="absolute inset-0 flex items-end gap-[2px]">
                {series.map((s, i) => {
                  const h = top ? (s.visits / top) * 100 : 0;
                  const on = i === shown;
                  return (
                    <button key={s.period} type="button"
                      aria-label={`${periodLabel(s.period, unit, true)}: ${s.visits} visitas`}
                      onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)}
                      className="group relative flex h-full min-w-0 flex-1 items-end justify-center outline-none">
                      <span className={`absolute inset-x-0 bottom-0 top-0 rounded-md transition ${on ? "bg-slate-100" : "group-hover:bg-slate-50"}`} />
                      <span
                        className={`relative w-full max-w-10 rounded-t-[4px] transition-colors ${i === last ? "bg-brand-600/55" : on ? "bg-brand-700" : "bg-brand-600"}`}
                        style={{ height: s.visits ? `max(${h}%, 3px)` : "0" }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
            {/* eje X */}
            <div className="relative mt-2 h-4 text-[11px] text-slate-400">
              {series.map((s, i) => {
                if ((last - i) % every !== 0) return null;
                const center = ((i + 0.5) / series.length) * 100;
                const edge = i === last ? { right: 0 } : i === 0 ? { left: 0 } : { left: `${center}%`, transform: "translateX(-50%)" };
                return <span key={s.period} className="absolute top-0 whitespace-nowrap" style={edge}>{periodLabel(s.period, unit)}</span>;
              })}
            </div>
          </div>
        </div>
      )}
      <p className="mt-3 text-xs text-slate-500">Toque o pase el mouse sobre una barra para ver el detalle. La barra clara es el periodo que va en curso.</p>
    </div>
  );
}

function niceMax(v: number) {
  if (v <= 4) return 4;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 2, 2.5, 4, 5, 10]) if (m * p >= v) return Math.ceil((m * p) / 2) * 2;
  return v;
}

/* ---------- Listas con barras ---------- */
function ListCard({ title, subtitle, rows, empty, unitLabel, Icon }: {
  title: string; subtitle: string; empty: string; unitLabel: [string, string]; Icon?: typeof Users;
  rows: { label: string; value: number; note?: string; Icon?: typeof Users }[];
}) {
  const total = rows.reduce((a, r) => a + r.value, 0);
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <h3 className="flex items-center gap-2 font-bold">{Icon && <Icon className="size-4 text-slate-400" />}{title}</h3>
      <p className="text-xs text-slate-500">{subtitle}</p>
      {rows.length === 0 ? (
        <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">{empty}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.map((r) => (
            <li key={r.label}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="flex min-w-0 items-center gap-1.5 font-medium text-slate-800">{r.Icon && <r.Icon className="size-4 shrink-0 text-slate-400" />}<span className="truncate">{r.label}</span></span>
                <span className="shrink-0 tabular-nums text-slate-600"><b className="text-slate-900">{nf.format(r.value)}</b> <span className="text-xs">{r.value === 1 ? unitLabel[0] : unitLabel[1]} · {total ? Math.round((r.value / total) * 100) : 0}%</span></span>
              </div>
              <div className="mt-1.5 h-2 rounded-full bg-slate-100">
                <div className="h-2 rounded-full bg-brand-600" style={{ width: `${(r.value / max) * 100}%` }} />
              </div>
              {r.note && <p className="mt-1 text-[11px] text-slate-500">{r.note}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function HoursCard({ hours, subtitle }: { hours: Report["hours"]; subtitle: string }) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(...hours.map((h) => h.visits), 0);
  const peak = max ? hours.find((h) => h.visits === max)! : null;
  const sel = active !== null ? hours[active] : null;
  return (
    <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <h3 className="flex items-center gap-2 font-bold"><Clock className="size-4 text-slate-400" />Horas con más visitas</h3>
      <p className="text-xs text-slate-500">{subtitle} · hora de Nicaragua</p>
      <p className="mt-3 min-h-5 text-sm text-slate-700">
        {sel ? <>De {hourLabel(sel.hour)} a {hourLabel((sel.hour + 1) % 24)}: <b className="tabular-nums">{nf.format(sel.visits)}</b> {sel.visits === 1 ? "visita" : "visitas"}</>
          : peak ? <>La hora más visitada es de <b>{hourLabel(peak.hour)} a {hourLabel((peak.hour + 1) % 24)}</b></> : "Aún no hay visitas."}
      </p>
      <div className="mt-3 flex h-32 items-end gap-[2px]" onMouseLeave={() => setActive(null)}>
        {hours.map((h, i) => (
          <button key={h.hour} type="button" aria-label={`${hourLabel(h.hour)}: ${h.visits} visitas`}
            onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)}
            className="relative flex h-full min-w-0 flex-1 items-end outline-none">
            <span className={`w-full rounded-t-[3px] ${active === i ? "bg-brand-700" : "bg-brand-600"}`} style={{ height: h.visits && max ? `max(${(h.visits / max) * 100}%, 3px)` : "0" }} />
          </button>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between border-t border-slate-300 pt-1 text-[11px] text-slate-400">
        <span>12 a.m.</span><span>6 a.m.</span><span>12 p.m.</span><span>6 p.m.</span><span>11 p.m.</span>
      </div>
    </section>
  );
}

function HelpCard() {
  return (
    <section className="min-w-0 rounded-2xl border border-brand-200 bg-brand-50 p-4 sm:p-5">
      <h3 className="flex items-center gap-2 font-bold"><Info className="size-4 text-brand-600" />¿Qué significa cada número?</h3>
      <dl className="mt-3 space-y-2.5 text-sm text-slate-700">
        <div><dt className="font-semibold">En línea ahora</dt><dd>Personas que tienen la página abierta en este momento. Cambia solo, en vivo.</dd></div>
        <div><dt className="font-semibold">Visitas</dt><dd>Una persona cuenta una vez por día, aunque abra varias páginas o regrese más tarde ese mismo día.</dd></div>
        <div><dt className="font-semibold">Personas distintas</dt><dd>Cuántos teléfonos o computadoras diferentes entraron en el periodo.</dd></div>
        <div><dt className="font-semibold">Páginas vistas</dt><dd>Cada vez que alguien abre una página (inicio, menú, eventos…).</dd></div>
        <div><dt className="font-semibold">No se cuentan</dt><dd>Las visitas del personal desde equipos donde se entró a este panel, ni robots automáticos.</dd></div>
      </dl>
    </section>
  );
}

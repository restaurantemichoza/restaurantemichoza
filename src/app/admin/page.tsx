"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, LineChart, BookOpen, CalendarDays, ChefHat, ClipboardList, Images, Inbox, QrCode, Settings, Tag, Wallet } from "lucide-react";
import { useAdmin } from "@/components/admin/admin-context";
import { PageHeader } from "@/components/admin/ui";
import { ORDERS_ENABLED } from "@/lib/features";
import { useOnline } from "@/lib/visits";

type Stats = { nuevos: number; platos: number; agotados: number; promos: number; eventos: number; fotos: number };

export default function Dashboard() {
  const { sb, session } = useAdmin();
  const [st, setSt] = useState<Stats | null>(null);
  const [live, setLive] = useState<{ nuevos: number; cocina: number; abiertas: number; mesas: number } | null>(null);
  const { online, ready } = useOnline(sb);
  const [visits, setVisits] = useState<{ today: number; week: number; month: number } | null>(null);

  useEffect(() => {
    const load = () =>
      sb.rpc("visit_overview").then(({ data }) => {
        if (data) setVisits({ today: data.today.visits, week: data.week.visits, month: data.month.visits });
      });
    load();
    const t = setInterval(load, 60_000);
    return () => clearInterval(t);
  }, [sb]);
  // Si entra alguien nuevo, el resumen se actualiza enseguida
  const onlineKeys = online.map((o) => o.key).sort().join(",");
  useEffect(() => {
    if (!onlineKeys) return;
    const t = setTimeout(() => {
      sb.rpc("visit_overview").then(({ data }) => {
        if (data) setVisits({ today: data.today.visits, week: data.week.visits, month: data.month.visits });
      });
    }, 2500);
    return () => clearTimeout(t);
  }, [onlineKeys, sb]);

  useEffect(() => {
    if (!ORDERS_ENABLED) return;
    (async () => {
      const [a, b, c, d] = await Promise.all([
        sb.from("orders").select("id", { count: "exact", head: true }).eq("status", "enviado"),
        sb.from("orders").select("id", { count: "exact", head: true }).in("status", ["confirmado", "preparando"]),
        sb.from("table_sessions").select("id", { count: "exact", head: true }).eq("status", "abierta"),
        sb.from("dining_tables").select("id", { count: "exact", head: true }).eq("active", true),
      ]);
      setLive({ nuevos: a.count ?? 0, cocina: b.count ?? 0, abiertas: c.count ?? 0, mesas: d.count ?? 0 });
    })();
  }, [sb]);

  useEffect(() => {
    const count = async (table: string, f?: (q: ReturnType<typeof sb.from>["select"] extends (...a: never[]) => infer R ? R : never) => unknown) => {
      let q = sb.from(table).select("id", { count: "exact", head: true });
      if (f) q = f(q as never) as typeof q;
      const { count } = await q;
      return count ?? 0;
    };
    (async () => {
      const [nuevos, platos, agotados, promos, eventos, fotos] = await Promise.all([
        count("messages", (q) => (q as never as { eq: (a: string, b: string) => unknown }).eq("status", "nuevo")),
        count("menu_items"),
        count("menu_items", (q) => (q as never as { eq: (a: string, b: boolean) => unknown }).eq("is_available", false)),
        sb.from("active_promotions").select("id", { count: "exact", head: true }).then((r) => r.count ?? 0),
        sb.from("public_events").select("id", { count: "exact", head: true }).eq("upcoming", true).then((r) => r.count ?? 0),
        count("gallery_images"),
      ]);
      setSt({ nuevos, platos, agotados, promos, eventos, fotos });
    })();
  }, [sb]);

  const cards = [
    { href: "/admin/mensajes", label: "Mensajes nuevos", value: st?.nuevos, Icon: Inbox, tone: st?.nuevos ? "bg-red-500 text-white" : "bg-white" },
    { href: "/admin/menus", label: "Platos en el menú", value: st?.platos, sub: st?.agotados ? `${st.agotados} agotados` : undefined, Icon: BookOpen },
    { href: "/admin/promociones", label: "Promociones activas", value: st?.promos, Icon: Tag },
    { href: "/admin/eventos", label: "Próximos eventos", value: st?.eventos, Icon: CalendarDays },
    { href: "/admin/galeria", label: "Fotos en galería", value: st?.fotos, Icon: Images },
    { href: "/admin/ajustes", label: "Horario y contacto", value: "Editar", Icon: Settings },
  ];
  const hour = Number(new Date().toLocaleString("en-US", { hour: "numeric", hour12: false, timeZone: "America/Managua" }));
  const saludo = hour < 12 ? "Buenos días" : hour < 18 ? "Buenas tardes" : "Buenas noches";

  return (
    <div>
      <PageHeader title={`${saludo} 👋`} description={`Bienvenido al panel de Restaurante Mi Choza · ${session?.user.email}`} />
      {ORDERS_ENABLED && (
      <section className="mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-brand to-[#ff8a65] p-5 text-white shadow-lg shadow-brand/20 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Pedidos en vivo</h2>
            <p className="text-sm text-white/85">{live?.mesas ? `${live.mesas} mesas con código QR` : "Cree las mesas y sus códigos QR para empezar a recibir pedidos."}</p>
          </div>
          <Link href={live?.mesas ? "/admin/comandas" : "/admin/mesas"} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-brand-700 shadow-sm">{live?.mesas ? "Abrir comandas" : "Crear mesas"} <ArrowRight className="size-4" /></Link>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { href: "/admin/comandas", label: "Por confirmar", value: live?.nuevos, Icon: ClipboardList },
            { href: "/admin/cocina", label: "En cocina y bar", value: live?.cocina, Icon: ChefHat },
            { href: "/admin/caja", label: "Mesas abiertas", value: live?.abiertas, Icon: Wallet },
            { href: "/admin/mesas", label: "Mesas con QR", value: live?.mesas, Icon: QrCode },
          ].map(({ href, label, value, Icon }) => (
            <Link key={href} href={href} className="rounded-2xl bg-white/15 p-3 backdrop-blur transition hover:bg-white/25">
              <Icon className="size-5 opacity-90" />
              <p className="mt-2 text-2xl font-extrabold tabular-nums">{value ?? "–"}</p>
              <p className="text-xs text-white/85">{label}</p>
            </Link>
          ))}
        </div>
      </section>
      )}

      <Link href="/admin/estadisticas" className="group mb-4 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 p-4 text-white shadow-lg shadow-emerald-700/20 transition hover:-translate-y-0.5 sm:p-5">
        <div className="flex items-center gap-3">
          <span className="relative flex size-3">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-white opacity-75" />
            <span className="relative inline-flex size-3 rounded-full bg-white" />
          </span>
          <div>
            <p className="text-3xl font-extrabold leading-none tabular-nums">{ready ? online.length : "–"}</p>
            <p className="mt-1 text-xs font-medium text-white/85">En línea ahora</p>
          </div>
        </div>
        <div className="flex flex-1 flex-wrap gap-x-6 gap-y-2 border-white/25 sm:border-l sm:pl-6">
          {([["Visitas hoy", visits?.today], ["Esta semana", visits?.week], ["Este mes", visits?.month]] as const).map(([l, v]) => (
            <div key={l}>
              <p className="text-xl font-bold leading-none tabular-nums">{v ?? "–"}</p>
              <p className="mt-1 text-xs text-white/85">{l}</p>
            </div>
          ))}
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-emerald-800">
          <LineChart className="size-4" /> Ver estadísticas <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
        </span>
      </Link>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {cards.map(({ href, label, value, sub, Icon, tone }) => (
          <Link key={href} href={href} className={`group rounded-2xl border border-slate-200 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-5 ${tone ?? "bg-white"}`}>
            <Icon className="size-6 opacity-70" />
            <p className="mt-4 text-3xl font-bold tabular-nums">{value ?? "–"}</p>
            <p className="mt-1 text-sm opacity-75">{label}</p>
            {sub && <p className="mt-1 text-xs font-semibold text-red-600">{sub}</p>}
          </Link>
        ))}
      </div>

      <section className="mt-8 rounded-2xl border border-brand-200 bg-brand-50 p-5 sm:p-6">
        <h2 className="text-lg font-bold">¿Qué puede hacer desde aquí?</h2>
        <ul className="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
          {[
            ["/admin/menus", "Cambiar precios o marcar un plato como agotado"],
            ["/admin/promociones", "Publicar una promoción con fecha de vencimiento"],
            ["/admin/eventos", "Anunciar un partido, karaoke o fecha especial"],
            ["/admin/galeria", "Subir varias fotos a la vez desde el celular"],
            ["/admin/ajustes", "Actualizar horario, teléfonos y la portada"],
            ["/admin/mensajes", "Responder cotizaciones por WhatsApp con un toque"],
            ["/admin/estadisticas", "Ver cuántas personas visitan la página, en vivo"],
            ["/admin/apariencia", "Cambiar el diseño, los colores y la animación del logo"],
          ].map(([href, t]) => (
            <li key={href}><Link href={href} className="flex items-center gap-2 rounded-xl bg-white/70 px-3 py-2.5 hover:bg-white"><ArrowRight className="size-4 text-brand-600" />{t}</Link></li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-slate-500">Todo lo que guarde se publica en el sitio al instante.</p>
      </section>
    </div>
  );
}

"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, CalendarDays, Images, Inbox, Settings, Tag } from "lucide-react";
import { useAdmin } from "@/components/admin/admin-context";
import { PageHeader } from "@/components/admin/ui";

type Stats = { nuevos: number; platos: number; agotados: number; promos: number; eventos: number; fotos: number };

export default function Dashboard() {
  const { sb, session } = useAdmin();
  const [st, setSt] = useState<Stats | null>(null);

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
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {cards.map(({ href, label, value, sub, Icon, tone }) => (
          <Link key={href} href={href} className={`group rounded-2xl border border-stone-200 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-5 ${tone ?? "bg-white"}`}>
            <Icon className="size-6 opacity-70" />
            <p className="mt-4 text-3xl font-bold tabular-nums">{value ?? "–"}</p>
            <p className="mt-1 text-sm opacity-75">{label}</p>
            {sub && <p className="mt-1 text-xs font-semibold text-red-600">{sub}</p>}
          </Link>
        ))}
      </div>

      <section className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6">
        <h2 className="text-lg font-bold">¿Qué puede hacer desde aquí?</h2>
        <ul className="mt-3 grid gap-2 text-sm text-stone-700 sm:grid-cols-2">
          {[
            ["/admin/menus", "Cambiar precios o marcar un plato como agotado"],
            ["/admin/promociones", "Publicar una promoción con fecha de vencimiento"],
            ["/admin/eventos", "Anunciar un partido, karaoke o fecha especial"],
            ["/admin/galeria", "Subir varias fotos a la vez desde el celular"],
            ["/admin/ajustes", "Actualizar horario, teléfonos y la portada"],
            ["/admin/mensajes", "Responder cotizaciones por WhatsApp con un toque"],
          ].map(([href, t]) => (
            <li key={href}><Link href={href} className="flex items-center gap-2 rounded-xl bg-white/70 px-3 py-2.5 hover:bg-white"><ArrowRight className="size-4 text-amber-600" />{t}</Link></li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-stone-500">Todo lo que guarde se publica en el sitio al instante.</p>
      </section>
    </div>
  );
}

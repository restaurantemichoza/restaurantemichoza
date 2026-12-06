import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { getPromotions, getSettings } from "@/lib/data";
import { formatDate, mediaUrl, waHref } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/site/page-hero";
import { btn } from "@/components/ui/section";

export async function generateMetadata() {
  "use cache";
  return pageMetadata({ title: "Promociones", description: "Promociones vigentes del Restaurante Mi Choza en Juigalpa, Chontales.", path: "/promociones" });
}

export default async function PromocionesPage() {
  const [promos, s] = await Promise.all([getPromotions(), getSettings()]);
  return (
    <>
      <PageHero eyebrow="Ofertas vigentes" title="Promociones" intro="Aproveche nuestras promociones de la semana. Se actualizan constantemente, ¡síganos en redes para no perderse ninguna!" image={mediaUrl(promos[0]?.image)} />
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        {promos.length === 0 ? (
          <div className="rounded-3xl border border-cream/10 bg-bark p-12 text-center">
            <p className="font-display text-2xl">Pronto tendremos nuevas promociones.</p>
            <Link href="/menu/mi-choza" className={`${btn.primary} mt-6`}>Ver el menú</Link>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {promos.map((p) => (
              <article key={p.id} className="reveal group flex flex-col overflow-hidden rounded-3xl border border-cream/10 bg-bark">
                <div className="relative aspect-[4/5] overflow-hidden bg-night">
                  <Image src={mediaUrl(p.image)} alt={p.title} fill sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" className="object-cover transition duration-700 group-hover:scale-[1.03]" />
                  {p.badge && <span className="absolute right-4 top-4 rounded-full bg-ember px-4 py-1.5 font-label text-sm uppercase tracking-wider shadow-lg">{p.badge}</span>}
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h2 className="font-display text-2xl font-semibold">{p.title}</h2>
                  {p.description && <p className="mt-2 flex-1 text-sm leading-relaxed text-sand/80">{p.description}</p>}
                  {p.ends_on && (
                    <p className="mt-4 flex items-center gap-2 text-xs uppercase tracking-wider text-amber">
                      <CalendarDays className="size-4" /> Válida hasta el {formatDate(p.ends_on)}
                    </p>
                  )}
                  <a href={p.cta_url || waHref(s.whatsapp, `Hola, me interesa la promoción: ${p.title}`)} target="_blank" rel="noopener" className={`${btn.primary} mt-6`}>
                    {p.cta_label || "Me interesa"} <ArrowUpRight className="size-4" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

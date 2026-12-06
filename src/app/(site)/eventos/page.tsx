import Image from "next/image";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { getEvents, getSettings } from "@/lib/data";
import { formatEventDate, mediaUrl, waHref } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/site/page-hero";
import { ContactForm } from "@/components/site/contact-form";
import { Eyebrow, btn } from "@/components/ui/section";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import type { EventRow } from "@/lib/types";

export async function generateMetadata() {
  "use cache";
  return pageMetadata({ title: "Eventos y salón para fiestas", description: "Próximos eventos en Mi Choza y salón para cumpleaños, bodas, graduaciones y eventos corporativos en Juigalpa.", path: "/eventos" });
}

function EventCard({ e, past = false }: { e: EventRow; past?: boolean }) {
  const d = formatEventDate(e.starts_at);
  return (
    <article className={`reveal group flex flex-col overflow-hidden rounded-3xl border border-cream/10 bg-bark ${past ? "opacity-80" : ""}`}>
      <div className="relative aspect-[16/10] overflow-hidden bg-night">
        <Image src={mediaUrl(e.image)} alt={e.title} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className={`object-cover transition duration-700 group-hover:scale-[1.03] ${past ? "grayscale-[40%]" : ""}`} />
        <div className="absolute left-4 top-4 rounded-2xl bg-night/85 px-3 py-2 text-center backdrop-blur">
          <p className="font-display text-2xl leading-none font-semibold text-amber">{d.day}</p>
          <p className="font-label text-xs uppercase tracking-widest">{d.month}</p>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-2xl font-semibold">{e.title}</h3>
        {e.description && <p className="mt-2 text-sm leading-relaxed text-sand/80">{e.description}</p>}
        <ul className="mt-4 space-y-1.5 text-sm text-sand/75">
          <li className="flex items-center gap-2 capitalize"><CalendarDays className="size-4 text-amber" />{d.full}</li>
          {!past && <li className="flex items-center gap-2"><Clock className="size-4 text-amber" />{d.time}</li>}
          {e.location && <li className="flex items-center gap-2"><MapPin className="size-4 text-amber" />{e.location}</li>}
        </ul>
      </div>
    </article>
  );
}

export default async function EventosPage() {
  const [{ upcoming, past }, s] = await Promise.all([getEvents(), getSettings()]);
  return (
    <>
      <PageHero eyebrow="Agenda y celebraciones" title="Eventos" intro="Partidos, noches de karaoke, fechas especiales y el mejor salón de Juigalpa para su celebración." image={mediaUrl("events/cada-partido.webp")} />

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <h2 className="font-display text-3xl font-semibold sm:text-4xl">Próximos eventos</h2>
        {upcoming.length === 0 ? (
          <p className="mt-6 rounded-3xl border border-cream/10 bg-bark p-8 text-sand/80">
            Estamos preparando nuevas fechas. Síganos en Facebook o escríbanos para enterarse primero.
          </p>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{upcoming.map((e) => <EventCard key={e.id} e={e} />)}</div>
        )}
      </section>

      <section id="cotizar" className="scroll-mt-24 bg-bark py-20 sm:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <Eyebrow>Salón para eventos</Eyebrow>
            <h2 className="mt-4 font-display text-4xl leading-tight font-semibold sm:text-5xl">Cotice su celebración</h2>
            <p className="mt-5 text-lg leading-relaxed text-sand/85">Cumpleaños, bodas, quinceaños, graduaciones, reuniones familiares y eventos de empresa. Cuéntenos qué necesita y le enviamos una propuesta con menú y precios.</p>
            <ul className="mt-8 space-y-3 text-sand/85">
              {["Menús para grupos y bocas para compartir", "Salón amplio con vista a las cordilleras de Amerrisque", "Sports Bar y karaoke en el Runaway Club", "Atención 24/7"].map((t) => (
                <li key={t} className="flex gap-3"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-amber" />{t}</li>
              ))}
            </ul>
            <a href={waHref(s.whatsapp, "Hola, quisiera cotizar un evento en Mi Choza.")} target="_blank" rel="noopener" className={`${btn.whatsapp} mt-8`}>
              <WhatsAppIcon className="size-4" /> Cotizar por WhatsApp
            </a>
          </div>
          <div className="rounded-3xl border border-cream/10 bg-night/60 p-6 sm:p-8">
            <ContactForm kind="evento" showEventFields />
          </div>
        </div>
      </section>

      {past.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">Eventos anteriores</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{past.slice(0, 6).map((e) => <EventCard key={e.id} e={e} past />)}</div>
        </section>
      )}
    </>
  );
}

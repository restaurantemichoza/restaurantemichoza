import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { getSettings } from "@/lib/data";
import { formatWhatsapp, mediaUrl, telHref, waHref } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/site/page-hero";
import { ContactForm } from "@/components/site/contact-form";
import { WhatsAppIcon } from "@/components/ui/brand-icons";

export async function generateMetadata() {
  "use cache";
  return pageMetadata({ title: "Contacto y ubicación", description: "Teléfono, WhatsApp, horario y cómo llegar al Restaurante Mi Choza, salida a Managua en Juigalpa, Chontales.", path: "/contacto" });
}

export default async function ContactoPage() {
  const s = await getSettings();
  const cards = [
    { Icon: Phone, label: "Llámenos", value: s.phone, href: telHref(s.phone) },
    { Icon: WhatsAppIcon, label: "WhatsApp", value: formatWhatsapp(s.whatsapp), href: waHref(s.whatsapp, "Hola Mi Choza"), ext: true },
    { Icon: MapPin, label: "Cómo llegar", value: "Salida a Managua, Juigalpa", href: s.maps_url ?? "#", ext: true },
    ...(s.email ? [{ Icon: Mail, label: "Correo", value: s.email, href: `mailto:${s.email}` }] : []),
  ];
  return (
    <>
      <PageHero eyebrow="Estamos para servirle" title="Contacto" intro={`${s.hours_summary}. Escríbanos, llámenos o visítenos.`} image={mediaUrl("hero/fachada.webp")} />
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ Icon, label, value, href, ext }) => (
            <a key={label} href={href} {...(ext ? { target: "_blank", rel: "noopener" } : {})} className="group flex items-center gap-4 rounded-3xl border border-cream/10 bg-bark p-5 transition hover:border-amber/50">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-amber/15 text-amber transition group-hover:bg-amber group-hover:text-ink"><Icon className="size-5" /></span>
              <span className="min-w-0">
                <span className="block font-label text-xs uppercase tracking-[0.2em] text-sand/60">{label}</span>
                <span className="block truncate font-medium">{value}</span>
              </span>
            </a>
          ))}
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-8 px-4 pb-24 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="rounded-3xl border border-cream/10 bg-bark p-6 sm:p-8">
          <h2 className="font-display text-3xl font-semibold">Envíenos un mensaje</h2>
          <p className="mt-2 mb-6 text-sand/75">Reservas, pedidos especiales, sugerencias o cualquier consulta.</p>
          <ContactForm kind="contacto" />
        </div>
        <div className="flex flex-col gap-6">
          <div className="min-h-80 flex-1 overflow-hidden rounded-3xl border border-cream/10">
            {s.maps_embed_url && <iframe src={s.maps_embed_url} title="Mapa del Restaurante Mi Choza" className="h-full min-h-80 w-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}
          </div>
          <div className="rounded-3xl border border-cream/10 bg-bark p-6">
            <h2 className="flex items-center gap-2 font-display text-2xl font-semibold"><Clock className="size-5 text-amber" /> Horario</h2>
            <dl className="mt-4 divide-y divide-cream/10">
              {s.hours.map((h) => (
                <div key={h.label} className="flex justify-between gap-4 py-3 text-sm"><dt className="text-sand/75">{h.label}</dt><dd className="text-right font-medium">{h.value}</dd></div>
              ))}
            </dl>
            <p className="mt-4 text-sm text-sand/70">{s.address}{s.address_note ? ` · ${s.address_note}` : ""}</p>
          </div>
        </div>
      </section>
    </>
  );
}

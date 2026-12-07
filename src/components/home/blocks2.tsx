"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { formatPrice, mediaUrl } from "@/lib/format";
import { SectionHeading } from "@/components/ui/section";
import type { Menu } from "@/lib/types";
import type { FeaturedItem } from "@/lib/queries";

const TITLE = (
  <>
    Tres cocinas, <span className="text-gradient-amber">un mismo sabor</span>
  </>
);
const INTRO = "Del restaurante familiar al Sports Bar y nuestro Ta' Rico: elija su menú y descubra precios actualizados.";

/* Lateral: carrusel horizontal de menús */
export function MenusCarrusel({ menus }: { menus: Menu[] }) {
  return (
    <section className="s-menus py-16 sm:py-24">
      <div className="px-4 sm:px-8 lg:px-12">
        <SectionHeading eyebrow="Nuestros menús" title={TITLE} intro={INTRO} />
      </div>
      <div className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:px-8 lg:px-12">
        {menus.map((m, i) => (
          <Link key={m.id} href={`/menu/${m.slug}`} className="scope-dark group relative isolate flex aspect-[4/5] w-[82vw] max-w-[26rem] shrink-0 snap-start flex-col justify-end overflow-hidden rounded-[1.75rem] p-6 sm:w-[24rem] lg:aspect-[3/4] lg:w-[30%] lg:max-w-none">
            <Image src={mediaUrl(m.cover_image)} alt={m.name} fill sizes="(min-width: 1024px) 30vw, 82vw" className="-z-10 object-cover transition duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
            <span className="absolute right-5 top-5 grid size-12 place-items-center rounded-full bg-amber text-ink transition group-hover:rotate-45"><ArrowUpRight className="size-5" /></span>
            <span className="font-label text-xs uppercase tracking-[0.25em] text-amber">0{i + 1} · {m.subtitle}</span>
            <h3 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">{m.name}</h3>
            <p className="mt-2 line-clamp-2 text-sm text-sand/85">{m.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* Pizarra: cada menú en una pizarrita con su foto como polaroid */
export function MenusPizarra({ menus }: { menus: Menu[] }) {
  return (
    <section className="s-menus py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading align="center" eyebrow="Nuestros menús" title={TITLE} intro={INTRO} />
        <div className="mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
          {menus.map((m, i) => (
            <Link key={m.id} href={`/menu/${m.slug}`} className={`board scope-dark group relative block rounded-xl px-6 pb-7 pt-24 transition hover:-translate-y-1 ${i === 1 ? "md:mt-8" : ""}`}>
              <span className={`polaroid absolute -top-8 left-1/2 block w-40 -translate-x-1/2 bg-[#f7f3ea] p-2 pb-6 shadow-xl transition group-hover:rotate-0 ${i % 2 ? "rotate-3" : "-rotate-3"}`}>
                <span className="relative block aspect-[4/3] overflow-hidden">
                  <Image src={mediaUrl(m.cover_image)} alt={m.name} fill sizes="160px" className="object-cover" />
                </span>
              </span>
              <p className="mt-4 text-center font-hand text-4xl leading-none text-amber">{m.name}</p>
              <p className="mt-1 text-center text-xs uppercase tracking-[0.25em] text-sand/60">{m.subtitle}</p>
              <p className="mt-4 text-center text-sm leading-relaxed text-sand/85">{m.description}</p>
              <p className="mt-5 text-center font-hand text-2xl text-cream underline decoration-amber decoration-wavy underline-offset-4">Ver el menú →</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Suiza: columnas con líneas finas, números grandes y fotos en gris */
export function MenusSuiza({ menus }: { menus: Menu[] }) {
  return (
    <section className="s-menus py-16 sm:py-24">
      <div className="mx-auto max-w-[90rem] px-4 sm:px-8">
        <SectionHeading eyebrow="Menús" title={TITLE} intro={INTRO} />
        <div className="mt-10 grid border-t border-cream md:grid-cols-3">
          {menus.map((m, i) => (
            <Link key={m.id} href={`/menu/${m.slug}`} className={`group block border-b border-cream/20 py-6 md:border-b-0 md:py-8 ${i ? "md:border-l md:pl-6" : ""} ${i < menus.length - 1 ? "md:pr-6" : ""}`}>
              <span className="flex items-baseline justify-between">
                <span className="font-display text-6xl font-bold tracking-[-0.06em] text-amber">0{i + 1}</span>
                <ArrowUpRight className="size-6 transition group-hover:-translate-y-1 group-hover:translate-x-1" />
              </span>
              <span className="relative mt-5 block aspect-square overflow-hidden grayscale transition duration-700 group-hover:grayscale-0">
                <Image src={mediaUrl(m.cover_image)} alt={m.name} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
              </span>
              <span className="mt-5 block font-display text-3xl font-bold tracking-[-0.03em]">{m.name}</span>
              <span className="mt-1 block text-xs uppercase tracking-[0.14em] text-sand/60">{m.subtitle}</span>
              <span className="mt-3 block text-sm leading-relaxed text-sand/80">{m.description}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Suiza: platos estrella como tabla */
export function FeaturedTabla({ featured }: { featured: FeaturedItem[] }) {
  if (!featured.length) return null;
  return (
    <section className="s-featured bg-bark py-16 sm:py-24">
      <div className="mx-auto max-w-[90rem] px-4 sm:px-8">
        <SectionHeading eyebrow="Recomendados" title="Platos estrella" action={{ href: "/menu/mi-choza", label: "Menú completo" }} />
        <ol className="mt-10 border-t border-cream">
          {featured.slice(0, 8).map((d, i) => (
            <li key={d.id}>
              <Link href={`/menu/${d.menu_slug}#plato-${d.id}`} className="group grid grid-cols-[2.5rem_1fr_auto] items-center gap-4 border-b border-cream/20 py-4 transition hover:bg-cream hover:text-night sm:grid-cols-[4rem_1fr_14rem_8rem_3rem] sm:px-2">
                <span className="text-sm text-sand/60 group-hover:text-night/60">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-xl font-bold tracking-[-0.02em] sm:text-2xl">{d.name}</span>
                <span className="hidden truncate text-sm text-sand/70 group-hover:text-night/70 sm:block">{d.menu_name}</span>
                <span className="text-right font-medium text-amber">{formatPrice(d.price, d.price_label)}</span>
                <ArrowRight className="hidden size-5 justify-self-end sm:block" />
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* Retro: menús en forma de arco con letras de rótulo */
export function MenusRetro({ menus }: { menus: Menu[] }) {
  return (
    <section className="s-menus py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading align="center" eyebrow="Nuestros menús" title={TITLE} intro={INTRO} />
        <div className="mt-12 grid gap-8 sm:grid-cols-2 md:grid-cols-3">
          {menus.map((m) => (
            <Link key={m.id} href={`/menu/${m.slug}`} className="retro-card group flex flex-col items-center bg-bark p-4 pb-6 text-center">
              <span className="relative block aspect-[4/5] w-full overflow-hidden rounded-t-full border-4 border-cream">
                <Image src={mediaUrl(m.cover_image)} alt={m.name} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
              </span>
              <span className="mt-5 font-display text-3xl">{m.name}</span>
              <span className="mt-1 text-xs uppercase tracking-[0.25em] text-sand/70">{m.subtitle}</span>
              <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-ember px-5 py-2 font-label text-sm uppercase tracking-[0.15em] text-white transition group-hover:bg-amber group-hover:text-ink">
                Ver menú <ArrowRight className="size-4" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen } from "lucide-react";
import { formatPrice, mediaUrl } from "@/lib/format";
import { SectionHeading, btn } from "@/components/ui/section";
import type { Menu } from "@/lib/types";
import type { FeaturedItem } from "@/lib/queries";

const MENUS_TITLE = (
  <>
    Tres cocinas, <span className="text-gradient-amber">un mismo sabor</span>
  </>
);
const MENUS_INTRO = "Del restaurante familiar al Sports Bar y nuestro Ta' Rico: elija su menú y descubra precios actualizados.";

/** Tarjeta de menú con foto de fondo (estructuras Inmersiva, Cartel y Mosaico). */
export function MenuPhotoCard({ m, i, className = "" }: { m: Menu; i: number; className?: string }) {
  return (
    <Link href={`/menu/${m.slug}`} className={`mcard scope-dark reveal group relative isolate flex flex-col justify-end overflow-hidden rounded-3xl border border-cream/10 p-7 ${className}`}>
      <Image src={mediaUrl(m.cover_image)} alt={m.name} fill sizes="(min-width: 768px) 50vw, 100vw" className="-z-10 object-cover transition duration-700 group-hover:scale-105" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/60 to-transparent" />
      <span className="font-label text-xs uppercase tracking-[0.3em] text-amber">0{i + 1} · {m.subtitle}</span>
      <h3 className="mt-2 font-display text-3xl font-semibold">{m.name}</h3>
      <p className="mt-2 line-clamp-2 text-sm text-sand/85">{m.description}</p>
      <span className="mt-5 inline-flex items-center gap-2 font-label text-sm uppercase tracking-[0.15em] text-cream">
        Ver menú <ArrowRight className="size-4 transition group-hover:translate-x-1" />
      </span>
    </Link>
  );
}

/* Alta cocina: filas alternadas foto / texto */
export function MenusZigzag({ menus }: { menus: Menu[] }) {
  return (
    <section className="s-menus py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading align="center" eyebrow="Nuestras cartas" title={MENUS_TITLE} intro={MENUS_INTRO} />
        <div className="mt-14 space-y-14 sm:mt-20 sm:space-y-24">
          {menus.map((m, i) => (
            <article key={m.id} className="reveal grid items-center gap-7 md:grid-cols-2 md:gap-14">
              <Link href={`/menu/${m.slug}`} className={`group relative block aspect-[4/3] overflow-hidden rounded-md ${i % 2 ? "md:order-2" : ""}`}>
                <Image src={mediaUrl(m.cover_image)} alt={m.name} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition duration-1000 group-hover:scale-105" />
                <span className="absolute inset-3 rounded-sm border border-white/30" aria-hidden="true" />
              </Link>
              <div className={`text-center md:text-left ${i % 2 ? "md:pl-4" : "md:pr-4"}`}>
                <p className="font-display text-6xl italic leading-none text-amber/40">0{i + 1}</p>
                <p className="mt-4 font-label text-xs uppercase tracking-[0.3em] text-amber">{m.subtitle}</p>
                <h3 className="mt-3 font-display text-4xl font-medium leading-tight sm:text-5xl">{m.name}</h3>
                <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-sand/80 sm:text-lg md:mx-0">{m.description}</p>
                <Link href={`/menu/${m.slug}`} className={`${btn.ghost} mt-7`}>
                  <BookOpen className="size-4" /> Ver la carta
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Revista: lista numerada grande */
export function MenusLista({ menus }: { menus: Menu[] }) {
  return (
    <section className="s-menus py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Nuestros menús" title={MENUS_TITLE} intro={MENUS_INTRO} />
        <ol className="mt-12 border-t border-cream/15">
          {menus.map((m, i) => (
            <li key={m.id}>
              <Link
                href={`/menu/${m.slug}`}
                className="reveal group grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-5 border-b border-cream/15 py-7 sm:grid-cols-[4.5rem_1fr_auto] sm:gap-x-8 lg:grid-cols-[6rem_1fr_15rem_auto] lg:py-9"
              >
                <span className="font-display text-4xl font-semibold text-amber sm:text-6xl">0{i + 1}</span>
                <div className="min-w-0">
                  <p className="font-label text-xs uppercase tracking-[0.25em] text-sand/60">{m.subtitle}</p>
                  <h3 className="mt-1 font-display text-3xl font-semibold transition group-hover:text-amber sm:text-5xl">{m.name}</h3>
                  <p className="mt-2 line-clamp-2 max-w-xl text-sand/75">{m.description}</p>
                </div>
                <div className="relative col-span-2 aspect-[16/9] overflow-hidden rounded-2xl sm:col-span-1 sm:aspect-[4/3] sm:w-40 lg:w-full">
                  <Image src={mediaUrl(m.cover_image)} alt={m.name} fill sizes="(min-width: 1024px) 240px, (min-width: 640px) 160px, 100vw" className="object-cover transition duration-700 group-hover:scale-110" />
                </div>
                <span className="hidden size-14 place-items-center rounded-full border border-cream/20 transition group-hover:rotate-45 group-hover:border-amber group-hover:bg-amber group-hover:text-ink lg:grid">
                  <ArrowUpRight className="size-5" />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* Mosaico: un bloque grande y dos pequeños */
export function MenusBento({ menus }: { menus: Menu[] }) {
  return (
    <section className="s-menus py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading align="center" eyebrow="Nuestros menús" title={MENUS_TITLE} intro={MENUS_INTRO} />
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {menus.map((m, i) => (
            <MenuPhotoCard key={m.id} m={m} i={i} className={i === 0 ? "min-h-[24rem] md:row-span-2 md:min-h-[36rem]" : "min-h-[17rem]"} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* Enmarcada: tarjetas claras con foto arriba */
export function MenusTarjetas({ menus }: { menus: Menu[] }) {
  return (
    <section className="s-menus py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Nuestros menús" title={MENUS_TITLE} intro={MENUS_INTRO} />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {menus.map((m, i) => (
            <Link key={m.id} href={`/menu/${m.slug}`} className="reveal group flex flex-col rounded-[1.75rem] border border-cream/10 bg-bark p-2.5 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[1.35rem]">
                <Image src={mediaUrl(m.cover_image)} alt={m.name} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
                <span className="absolute left-3 top-3 rounded-full bg-night/80 px-3 py-1 font-label text-[0.68rem] uppercase tracking-[0.2em] text-amber backdrop-blur">0{i + 1}</span>
              </div>
              <div className="flex flex-1 flex-col p-4 sm:p-5">
                <p className="font-label text-xs uppercase tracking-[0.22em] text-sand/60">{m.subtitle}</p>
                <h3 className="mt-1 font-display text-2xl font-semibold">{m.name}</h3>
                <p className="mt-2 line-clamp-2 flex-1 text-sm text-sand/75">{m.description}</p>
                <span className="mt-5 inline-flex items-center justify-between rounded-full bg-night px-5 py-3 font-label text-sm uppercase tracking-[0.14em] transition group-hover:bg-amber group-hover:text-ink">
                  Ver menú <ArrowRight className="size-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Alta cocina y Revista: platos estrella como una carta con precios punteados */
export function FeaturedCarta({ featured }: { featured: FeaturedItem[] }) {
  if (!featured.length) return null;
  return (
    <section className="s-featured bg-bark py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading align="center" eyebrow="Recomendados de la casa" title="Platos estrella" intro="Los favoritos de nuestros clientes, preparados con las recetas que mantenemos desde la apertura." />
        <div className="mt-12 grid gap-x-12 gap-y-1 rounded-[2rem] border border-cream/10 bg-night/60 p-3 sm:p-6 md:grid-cols-2 lg:p-10">
          {featured.slice(0, 8).map((d) => (
            <Link key={d.id} href={`/menu/${d.menu_slug}#plato-${d.id}`} className="reveal group flex items-center gap-4 rounded-2xl p-3 transition hover:bg-cream/5">
              <span className="relative size-16 shrink-0 overflow-hidden rounded-full ring-2 ring-amber/30 sm:size-20">
                <Image src={mediaUrl(d.image)} alt={d.name} fill sizes="80px" className="object-cover transition duration-500 group-hover:scale-110" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-3">
                  <span className="font-display text-lg font-semibold leading-tight sm:text-xl">{d.name}</span>
                  <span className="mb-1 hidden min-w-6 flex-1 border-b border-dotted border-cream/30 sm:block" />
                  <span className="ml-auto shrink-0 font-label text-base text-amber sm:ml-0 sm:text-lg">{formatPrice(d.price, d.price_label)}</span>
                </span>
                <span className="mt-1 block truncate text-sm text-sand/65">{d.description || d.menu_name}</span>
              </span>
            </Link>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link href="/menu/mi-choza" className={btn.primary}>
            <BookOpen className="size-4" /> Ver la carta completa
          </Link>
        </div>
      </div>
    </section>
  );
}

"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Clock, Flame, MapPin, Phone, Tv } from "lucide-react";
import { formatPrice, mediaUrl, telHref, waHref } from "@/lib/format";
import { btn } from "@/components/ui/section";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { HeroSlides } from "@/components/site/hero-slides";
import { asset } from "@/lib/format";
import type { HeroProps } from "./heroes";

const reserve = (s: HeroProps["s"]) => waHref(s.whatsapp, "Hola Mi Choza, quisiera hacer una reservación.");
const menuHref = (m: HeroProps["menus"]) => `/menu/${m[0]?.slug ?? "mi-choza"}`;

/* ============ Lateral: foto grande + columna tipo tablero ============ */
export function HeroLateral({ s, menus, images, featured }: HeroProps) {
  return (
    <section className="s-hero grid bg-night lg:min-h-[100svh] lg:grid-cols-[minmax(0,1fr)_21rem]">
      <div className="scope-dark relative isolate flex min-h-[78svh] flex-col justify-end overflow-hidden lg:min-h-full">
        <HeroSlides images={images} overlay="soft" dots={false} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/5" aria-hidden="true" />
        <div className="relative z-10 p-5 pb-8 sm:p-10 lg:p-14">
          <p className="inline-flex animate-fade-up items-center gap-2 rounded-full bg-amber px-3.5 py-1.5 font-label text-xs uppercase tracking-[0.2em] text-ink [animation-delay:.2s]">
            <span className="size-1.5 animate-pulse rounded-full bg-ink" /> Abierto ahora · 24/7
          </p>
          <h1 className="mt-5 max-w-4xl animate-fade-up font-display text-[clamp(2.6rem,6.6vw,6rem)] leading-[0.98] font-semibold tracking-tight text-balance [animation-delay:.35s]">{s.hero_title}</h1>
          <p className="mt-5 max-w-xl animate-fade-up text-lg leading-relaxed text-sand/90 [animation-delay:.5s]">{s.hero_subtitle}</p>
          <div className="mt-8 flex animate-fade-up flex-col gap-3 [animation-delay:.65s] sm:flex-row">
            <Link href={menuHref(menus)} className={btn.primary}><BookOpen className="size-4" /> Ver el menú</Link>
            <a href={reserve(s)} target="_blank" rel="noopener" className={btn.ghost}><WhatsAppIcon className="size-4" /> Reservar</a>
          </div>
        </div>
      </div>
      <aside className="flex flex-col gap-4 border-cream/10 bg-bark p-4 sm:p-6 lg:border-l">
        <div className="flex items-center justify-between">
          <p className="font-label text-xs uppercase tracking-[0.25em] text-amber">Hoy recomendamos</p>
          <Link href={menuHref(menus)} className="text-xs font-medium text-sand/70 hover:text-amber">Ver todo</Link>
        </div>
        <ul className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          {featured.slice(0, 3).map((d) => (
            <li key={d.id}>
              <Link href={`/menu/${d.menu_slug}#plato-${d.id}`} className="group flex items-center gap-3 rounded-2xl bg-night p-2.5 transition hover:ring-2 hover:ring-amber/50">
                <span className="relative size-16 shrink-0 overflow-hidden rounded-xl">
                  <Image src={mediaUrl(d.image)} alt={d.name} fill sizes="64px" className="object-cover transition duration-500 group-hover:scale-110" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{d.name}</span>
                  <span className="font-label text-sm text-amber">{formatPrice(d.price, d.price_label)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-amber p-4 text-ink">
            <Clock className="size-5" />
            <p className="mt-3 font-display text-3xl font-bold leading-none">24/7</p>
            <p className="mt-1 text-xs font-medium opacity-80">Todos los días</p>
          </div>
          <a href={telHref(s.phone)} className="rounded-2xl bg-night p-4 transition hover:ring-2 hover:ring-amber/50">
            <Phone className="size-5 text-amber" />
            <p className="mt-3 font-display text-xl font-semibold leading-tight">{s.phone}</p>
            <p className="mt-1 text-xs text-sand/70">Llamar ahora</p>
          </a>
        </div>
        <a href={s.maps_url ?? "#"} target="_blank" rel="noopener" className="mt-auto flex items-center gap-3 rounded-2xl border border-cream/10 p-4 transition hover:border-amber">
          <MapPin className="size-5 shrink-0 text-amber" />
          <span className="text-sm text-sand/85">Salida a Managua, Juigalpa · Cómo llegar</span>
          <ArrowUpRight className="ml-auto size-4 shrink-0" />
        </a>
      </aside>
    </section>
  );
}

/* ============ Pizarra: menú del día escrito a tiza ============ */
export function HeroPizarra({ s, menus, images, featured }: HeroProps) {
  return (
    <section className="s-hero bg-night px-3 pb-10 pt-6 sm:px-6 sm:pb-14 sm:pt-10">
      <div className="board scope-dark relative mx-auto max-w-7xl overflow-hidden rounded-[1.25rem] px-5 py-10 sm:px-10 sm:py-14 lg:px-14">
        <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          <div className="relative">
            <p className="font-hand text-3xl text-amber sm:text-4xl">¡Bienvenidos a Mi Choza!</p>
            <h1 className="chalk-underline mt-3 font-display text-[clamp(2.7rem,6.4vw,5.6rem)] leading-[0.98] font-bold text-balance">{s.hero_title}</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-sand/90">{s.hero_subtitle}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={menuHref(menus)} className={btn.primary}><BookOpen className="size-4" /> Ver el menú</Link>
              <a href={reserve(s)} target="_blank" rel="noopener" className={btn.ghost}><WhatsAppIcon className="size-4" /> Reservar</a>
            </div>
            <div className="mt-10 hidden gap-5 sm:flex">
              {images.slice(0, 2).concat(featured.slice(0, 1).map((d) => mediaUrl(d.image))).map((src, i) => (
                <span key={src + i} className={`polaroid relative block w-32 shrink-0 bg-[#f7f3ea] p-2 pb-7 shadow-xl ${i === 1 ? "rotate-3" : i === 2 ? "-rotate-2" : "-rotate-6"}`}>
                  <span className="relative block aspect-square overflow-hidden">
                    <Image src={src} alt="" fill sizes="128px" className="object-cover" />
                  </span>
                </span>
              ))}
            </div>
          </div>

          <div className="relative rounded-xl border-2 border-dashed border-cream/25 p-5 sm:p-8">
            <p className="text-center font-hand text-4xl text-amber sm:text-5xl">Menú del día</p>
            <p className="mt-1 text-center text-xs uppercase tracking-[0.3em] text-sand/60">~ Recomendados de la casa ~</p>
            <ul className="mt-6 space-y-4">
              {featured.slice(0, 6).map((d) => (
                <li key={d.id}>
                  <Link href={`/menu/${d.menu_slug}#plato-${d.id}`} className="group block">
                    <span className="flex items-baseline gap-2">
                      <span className="font-hand text-2xl leading-none text-cream transition group-hover:text-amber sm:text-[1.7rem]">{d.name}</span>
                      <span className="mb-1 min-w-4 flex-1 border-b-2 border-dotted border-cream/30" />
                      <span className="shrink-0 font-hand text-2xl leading-none text-amber sm:text-[1.7rem]">{formatPrice(d.price, d.price_label)}</span>
                    </span>
                    {d.description && <span className="mt-0.5 block truncate text-sm text-sand/60">{d.description}</span>}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-center font-hand text-2xl text-sand/80">Abierto 24 horas ★ {s.phone}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============ Suiza: tipografía enorme, retícula y líneas finas ============ */
export function HeroSuiza({ s, menus, images }: HeroProps) {
  const meta = [
    ["Lugar", "Juigalpa, Chontales"],
    ["Desde", String(s.founded_year ?? 1992)],
    ["Horario", "24 horas · 7 días"],
    ["Teléfono", s.phone ?? ""],
  ];
  return (
    <section className="s-hero bg-night pt-6 sm:pt-10">
      <div className="mx-auto max-w-[90rem] px-4 sm:px-8">
        <dl className="grid grid-cols-2 border-t border-cream sm:grid-cols-4">
          {meta.map(([k, v], i) => (
            <div key={k} className={`py-3 ${i % 2 ? "pl-4" : ""} sm:pl-0 ${i ? "sm:border-l sm:border-cream/20 sm:pl-4" : ""}`}>
              <dt className="text-[0.7rem] uppercase tracking-[0.14em] text-sand/60">{k}</dt>
              <dd className="mt-0.5 text-sm font-medium">{v}</dd>
            </div>
          ))}
        </dl>
        <h1 className="mt-8 animate-fade-up font-display text-[clamp(3rem,10.5vw,10.5rem)] leading-[0.86] font-bold tracking-[-0.055em] text-balance [animation-delay:.2s] sm:mt-12">
          {s.hero_title}
          <span className="text-amber">.</span>
        </h1>
        <div className="mt-10 grid gap-8 border-t border-cream pt-6 sm:mt-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-lg leading-relaxed text-sand/85">{s.hero_subtitle}</p>
            <div className="mt-8 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
              <Link href={menuHref(menus)} className="group flex items-center justify-between bg-cream px-5 py-4 font-medium text-night transition hover:bg-amber hover:text-ink">
                Ver el menú <ArrowRight className="size-5 transition group-hover:translate-x-1" />
              </Link>
              <a href={reserve(s)} target="_blank" rel="noopener" className="group flex items-center justify-between border border-cream px-5 py-4 font-medium transition hover:border-amber hover:text-amber">
                Reservar por WhatsApp <ArrowUpRight className="size-5" />
              </a>
            </div>
          </div>
          <div className="scope-dark relative aspect-[16/10] overflow-hidden grayscale transition duration-700 hover:grayscale-0 lg:col-span-8">
            <HeroSlides images={images} overlay="soft" dots={false} />
            <span className="absolute bottom-3 right-3 z-10 bg-night px-2 py-1 text-[0.7rem] uppercase tracking-[0.14em] text-cream">Fig. 1 — Terraza, Amerrisque</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============ Retro diner: rayos, insignia redonda y cuadros ============ */
export function HeroRetro({ s, menus }: HeroProps) {
  return (
    <section className="s-hero sunburst relative isolate overflow-hidden pb-16 pt-12 sm:pb-24 sm:pt-16">
      <div className="mx-auto flex max-w-5xl flex-col items-center px-4 text-center">
        <div className="retro-badge scope-dark relative grid size-[17rem] animate-fade-up place-items-center rounded-full sm:size-[21rem]">
          <div className="flex flex-col items-center px-8">
            <span className="text-xs tracking-[0.4em] text-amber">★ ★ ★</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/brand/logo.webp")} alt="Restaurante Mi Choza" width={694} height={183} className="mt-2 w-full max-w-[15rem]" />
            <span className="retro-ribbon mt-3 px-6 py-1.5 font-label text-sm uppercase tracking-[0.3em] text-white">Desde {s.founded_year ?? 1992}</span>
            <span className="mt-2 text-[0.65rem] uppercase tracking-[0.35em] text-sand/80">Juigalpa · Chontales</span>
          </div>
        </div>
        <h1 className="mt-10 animate-fade-up font-display text-[clamp(2.6rem,7vw,5.4rem)] leading-[1.02] text-balance [animation-delay:.3s] [text-shadow:3px_3px_0_var(--color-bark-2)]">{s.hero_title}</h1>
        <p className="mt-5 max-w-2xl animate-fade-up text-lg leading-relaxed text-sand/85 [animation-delay:.45s]">{s.hero_subtitle}</p>
        <div className="mt-8 flex w-full animate-fade-up flex-col justify-center gap-4 [animation-delay:.6s] sm:w-auto sm:flex-row">
          <Link href={menuHref(menus)} className="retro-btn bg-amber text-ink"><BookOpen className="size-4" /> Ver el menú</Link>
          <a href={reserve(s)} target="_blank" rel="noopener" className="retro-btn bg-night text-cream"><WhatsAppIcon className="size-4" /> Reservar</a>
        </div>
        <ul className="mt-12 grid w-full max-w-3xl gap-3 sm:grid-cols-3">
          {[
            [Clock, "Abierto 24/7", "Desayuno, almuerzo y cena"],
            [Flame, "A la parrilla", "Cortes y mariscos frescos"],
            [Tv, "Sports Bar", "Partidos y karaoke"],
          ].map(([Icon, t, d]) => {
            const I = Icon as typeof Clock;
            return (
              <li key={t as string} className="retro-ticket flex items-center gap-3 bg-night px-4 py-3 text-left">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ember text-white"><I className="size-5" /></span>
                <span>
                  <span className="block font-display text-xl leading-tight">{t as string}</span>
                  <span className="text-xs text-sand/70">{d as string}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

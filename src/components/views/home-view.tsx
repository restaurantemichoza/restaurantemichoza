"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Clock, Flame, MapPin, Phone, Star } from "lucide-react";
import { formatEventDate, formatPrice, mediaUrl, telHref, waHref } from "@/lib/format";
import { Eyebrow, SectionHeading, btn } from "@/components/ui/section";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { HeroSlides } from "@/components/site/hero-slides";
import { SPACE_ICONS } from "@/components/site/icons";
import { useLive, useSite } from "@/lib/live";
import { L } from "@/components/site/layout-variant";
import { HeroCartel, HeroCentrado, HeroDividido, HeroMarco, HeroMosaico, type HeroProps } from "@/components/home/heroes";
import { HeroLateral, HeroPizarra, HeroRetro, HeroSuiza } from "@/components/home/heroes2";
import { FeaturedTabla, MenusCarrusel, MenusPizarra, MenusRetro, MenusSuiza } from "@/components/home/blocks2";
import { FeaturedCarta, MenuPhotoCard, MenusBento, MenusLista, MenusTarjetas, MenusZigzag } from "@/components/home/blocks";
import { Experience, Fishing, ViewBand } from "@/components/home/experience";
import { SocialFollow } from "@/components/home/social-follow";
import { qEvents, qFeatured, qGallery, qPromotions, qSpaces, type EventsSplit, type FeaturedItem } from "@/lib/queries";
import type { GalleryImage, Promotion, Space } from "@/lib/types";

export type HomeData = { featured: FeaturedItem[]; promos: Promotion[]; spaces: Space[]; gallery: GalleryImage[]; events: EventsSplit };

export function HomeView({ initial }: { initial: HomeData }) {
  const { settings: s, menus } = useSite();
  const { featured, promos, spaces, gallery, events } = useLive(initial, async (sb) => {
    const [featured, promos, spaces, gallery, events] = await Promise.all([qFeatured(sb), qPromotions(sb), qSpaces(sb), qGallery(sb), qEvents(sb)]);
    return { featured, promos, spaces, gallery, events };
  });
  const heroImages = (s.hero_images.length ? s.hero_images : ["hero/terraza-amerrisque.webp"]).map(mediaUrl);
  const galleryPreview = gallery.filter((g) => g.category !== "eventos").slice(0, 7);
  const nextEvent = events.upcoming[0];
  const heroProps: HeroProps = {
    s, menus, featured,
    images: heroImages,
    extra: [...gallery.map((g) => g.image), ...menus.map((m) => m.cover_image)].filter(Boolean).map((x) => mediaUrl(x as string)),
  };

  // Cada estructura (Panel → Apariencia) muestra su propia portada, bloques y orden de secciones.
  return (
    <div className="home flex flex-col">
      {/* ============ PORTADA ============ */}
      <L show="elegante"><HeroCentrado {...heroProps} /></L>
      <L show="dividido"><HeroDividido {...heroProps} /></L>
      <L show="mosaico"><HeroMosaico {...heroProps} /></L>
      <L show="cartel"><HeroCartel {...heroProps} /></L>
      <L show="marco"><HeroMarco {...heroProps} /></L>
      <L show="lateral"><HeroLateral {...heroProps} /></L>
      <L show="pizarra"><HeroPizarra {...heroProps} /></L>
      <L show="suiza"><HeroSuiza {...heroProps} /></L>
      <L show="retro"><HeroRetro {...heroProps} /></L>
      <L show="clasico">
      <section className="scope-dark s-hero relative isolate flex min-h-[100svh] items-end overflow-hidden pb-28 pt-32 sm:items-center sm:pb-24">
        <HeroSlides images={heroImages} />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <Eyebrow className="animate-fade-up [animation-delay:.2s]">Juigalpa, Chontales · Desde {s.founded_year ?? 1992}</Eyebrow>
            <h1 className="mt-5 animate-fade-up font-display text-[clamp(2.6rem,8vw,5.6rem)] leading-[0.98] font-semibold tracking-tight text-balance [animation-delay:.35s]">
              {s.hero_title}
            </h1>
            <p className="mt-6 max-w-xl animate-fade-up text-lg leading-relaxed text-pretty text-sand/90 [animation-delay:.5s] sm:text-xl">
              {s.hero_subtitle}
            </p>
            <div className="mt-9 flex animate-fade-up flex-col gap-3 [animation-delay:.65s] sm:flex-row">
              <Link href={`/menu/${menus[0]?.slug ?? "mi-choza"}`} className={btn.primary}>
                <BookOpen className="size-4" /> Ver el menú
              </Link>
              <a href={waHref(s.whatsapp, "Hola Mi Choza, quisiera hacer una reservación.")} target="_blank" rel="noopener" className={btn.ghost}>
                <WhatsAppIcon className="size-4" /> Reservar por WhatsApp
              </a>
            </div>
            <ul className="mt-10 flex animate-fade-up flex-wrap gap-x-6 gap-y-3 text-sm text-sand/90 [animation-delay:.8s]">
              <li className="flex items-center gap-2"><Clock className="size-4 text-amber" />{s.hours_summary}</li>
              <li className="flex items-center gap-2"><MapPin className="size-4 text-amber" />Salida a Managua, Juigalpa</li>
              <li><a href={telHref(s.phone)} className="flex items-center gap-2 hover:text-amber"><Phone className="size-4 text-amber" />{s.phone}</a></li>
            </ul>
          </div>
        </div>
      </section>
      </L>

      {/* ============ CINTA ============ */}
      <div className="s-cinta overflow-hidden border-y border-amber/15 bg-bark py-4" aria-hidden="true">
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-label text-sm uppercase tracking-[0.3em] text-sand/70">
          {Array.from({ length: 2 }).map((_, k) => (
            <div key={k} className="flex gap-10">
              {["Cortes a la parrilla", "Mariscos frescos", "Desayunos nicas", "Sports Bar", "Karaoke Runaway Club", "Área de pesca", "Salón para eventos", "Abierto 24/7"].map((t) => (
                <span key={t} className="flex items-center gap-10">{t}<Flame className="size-3.5 text-ember" /></span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ============ MENÚS ============ */}
      <L show="elegante"><MenusZigzag menus={menus} /></L>
      <L show="dividido"><MenusLista menus={menus} /></L>
      <L show="mosaico"><MenusBento menus={menus} /></L>
      <L show="marco"><MenusTarjetas menus={menus} /></L>
      <L show="lateral"><MenusCarrusel menus={menus} /></L>
      <L show="pizarra"><MenusPizarra menus={menus} /></L>
      <L show="suiza"><MenusSuiza menus={menus} /></L>
      <L show="retro"><MenusRetro menus={menus} /></L>
      <L show="clasico cartel">
      <section className="s-menus wood-lines py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Nuestros menús" title={<>Tres cocinas, <span className="text-gradient-amber">un mismo sabor</span></>} intro="Del restaurante familiar al Sports Bar y nuestro Ta' Rico: elija su menú y descubra precios actualizados." />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {menus.map((m, i) => <MenuPhotoCard key={m.id} m={m} i={i} className="min-h-[22rem] sm:min-h-[26rem]" />)}
          </div>
        </div>
      </section>

      </L>
      {/* ============ LA EXPERIENCIA (video) ============ */}
      <Experience s={s} />

      {/* ============ PLATOS ESTRELLA ============ */}
      <L show="elegante dividido"><FeaturedCarta featured={featured} /></L>
      <L show="suiza"><FeaturedTabla featured={featured} /></L>
      {featured.length > 0 && (
        <L show="clasico mosaico cartel marco lateral retro">
        <section className="s-featured bg-bark py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading eyebrow="Recomendados de la casa" title="Platos estrella" intro="Los favoritos de nuestros clientes, preparados con las recetas que mantenemos desde la apertura." action={{ href: "/menu/mi-choza", label: "Menú completo" }} />
          </div>
          <div className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4 sm:px-6 lg:mx-auto lg:grid lg:max-w-7xl lg:grid-cols-4 lg:overflow-visible lg:px-8">
            {featured.slice(0, 8).map((d) => (
              <Link key={d.id} href={`/menu/${d.menu_slug}#plato-${d.id}`} className="fcard reveal group w-[78vw] max-w-xs shrink-0 snap-start overflow-hidden rounded-3xl border border-cream/10 bg-night/60 sm:w-80 lg:w-auto lg:max-w-none">
                <div className="relative aspect-square overflow-hidden">
                  <Image src={mediaUrl(d.image)} alt={d.name} fill sizes="(min-width: 1024px) 25vw, 80vw" className="object-cover transition duration-700 group-hover:scale-105" />
                  <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-night/75 px-3 py-1 text-xs text-amber backdrop-blur"><Star className="size-3 fill-amber" /> Recomendado</span>
                </div>
                <div className="flex items-start justify-between gap-3 p-5">
                  <div>
                    <h3 className="font-display text-xl font-semibold leading-tight">{d.name}</h3>
                    <p className="mt-1 text-xs uppercase tracking-wider text-sand/60">{d.menu_name}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-amber/15 px-3 py-1 font-label text-sm text-amber">{formatPrice(d.price, d.price_label)}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
        </L>
      )}

      {/* ============ PROMOCIONES ============ */}
      {promos.length > 0 && (
        <section className="s-promos py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading eyebrow="Vigentes hoy" title="Promociones" action={{ href: "/promociones", label: "Ver todas" }} />
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {promos.slice(0, 3).map((p) => (
                <article key={p.id} className="pcard reveal group flex flex-col overflow-hidden rounded-3xl border border-cream/10 bg-bark">
                  <div className="relative aspect-[4/5] overflow-hidden bg-night">
                    <Image src={mediaUrl(p.image)} alt={p.title} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition duration-700 group-hover:scale-[1.03]" />
                    {p.badge && <span className="absolute right-4 top-4 rounded-full bg-ember px-4 py-1.5 font-label text-sm uppercase tracking-wider text-cream shadow-lg">{p.badge}</span>}
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-2xl font-semibold">{p.title}</h3>
                    {p.description && <p className="mt-2 flex-1 text-sm leading-relaxed text-sand/80">{p.description}</p>}
                    <a href={p.cta_url || waHref(s.whatsapp, `Hola, me interesa la promoción: ${p.title}`)} target="_blank" rel="noopener" className="mt-5 inline-flex items-center gap-2 font-label text-sm uppercase tracking-[0.15em] text-amber">
                      {p.cta_label || "Me interesa"} <ArrowUpRight className="size-4" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============ ESPACIOS ============ */}
      <section className="s-spaces grain bg-bark py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Un lugar para cada momento" title="Nuestros espacios" intro="Rodeados de las cordilleras de Amerrisque, con áreas para comer en familia, ver el partido, cantar y celebrar." />
          <div className="spaces-grid mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {spaces.map((sp) => {
              const Icon = SPACE_ICONS[sp.icon ?? ""] ?? SPACE_ICONS.sparkles;
              return (
                <article key={sp.id} className="scope-dark reveal group relative isolate flex min-h-72 flex-col justify-end overflow-hidden rounded-3xl border border-cream/10 p-6">
                  <Image src={mediaUrl(sp.image)} alt={sp.name} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="-z-10 object-cover transition duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/70 to-night/10" />
                  <span className="mb-auto grid size-12 place-items-center rounded-2xl bg-amber/90 text-ink shadow-lg"><Icon className="size-6" /></span>
                  <h3 className="mt-6 font-display text-2xl font-semibold">{sp.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-sand/85">{sp.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============ ÁREA DE PESCA ============ */}
      <Fishing s={s} />

      {/* ============ HISTORIA ============ */}
      <section className="s-hist wood-lines py-20 sm:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-20 lg:px-8">
          <div className="hist-img reveal relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-cream/10">
              <Image src={mediaUrl(s.about_image)} alt="Terraza del Restaurante Mi Choza en Juigalpa, Chontales" fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
            </div>
            <div className="absolute -bottom-6 -right-2 rounded-3xl border border-amber/30 bg-night/90 p-6 text-center shadow-2xl backdrop-blur sm:-right-6">
              <p className="font-display text-5xl font-semibold text-amber">{s.founded_year ?? 1992}</p>
              <p className="mt-1 font-label text-xs uppercase tracking-[0.25em] text-sand/80">Nuestra historia</p>
            </div>
          </div>
          <div className="reveal">
            <Eyebrow>Desde {s.founded_year ?? 1992}</Eyebrow>
            <h2 className="mt-4 font-display text-4xl leading-tight font-semibold sm:text-5xl">{s.about_title}</h2>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-pretty text-sand/85 sm:text-lg">
              {(s.about_text ?? "").split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
            </div>
            <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-cream/10 pt-8">
              {[
                ["24/7", "Abierto"],
                [String(spaces.length || 4), "Espacios"],
                ["8.ª", "Visita gratis*"],
              ].map(([v, l]) => (
                <div key={l}>
                  <dt className="font-label text-[0.68rem] uppercase tracking-[0.2em] text-sand/60">{l}</dt>
                  <dd className="mt-1 font-display text-3xl font-semibold text-amber">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-xs text-sand/50">*Con la tarjeta de cliente frecuente, en la octava visita come gratis.</p>
          </div>
        </div>
      </section>

      {/* ============ VISTA PANORÁMICA ============ */}
      <ViewBand s={s} />

      {/* ============ GALERÍA ============ */}
      {galleryPreview.length > 0 && (
        <section className="s-gallery bg-bark py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading eyebrow="Galería" title="Se come con los ojos" action={{ href: "/galeria", label: "Ver galería" }} />
            <div className="mt-12 grid auto-rows-[9rem] grid-cols-2 gap-3 sm:auto-rows-[12rem] md:grid-cols-4">
              {galleryPreview.map((g, i) => (
                <Link key={g.id} href="/galeria" className={`reveal group relative overflow-hidden rounded-2xl ${i === 0 ? "col-span-2 row-span-2" : ""} ${i === 3 ? "md:row-span-2" : ""}`}>
                  <Image src={mediaUrl(g.image)} alt={g.caption ?? "Mi Choza"} fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover transition duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-night/70 to-transparent opacity-0 transition group-hover:opacity-100" />
                  {g.caption && <span className="absolute bottom-3 left-3 text-sm font-medium opacity-0 transition group-hover:opacity-100">{g.caption}</span>}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============ EVENTOS ============ */}
      <section className="s-events scope-dark relative isolate overflow-hidden py-20 sm:py-28">
        <Image src={mediaUrl("venue/fachada-noche.webp")} alt="" fill sizes="100vw" className="-z-10 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-night via-night/90 to-night/60" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="reveal">
            <Eyebrow>Salón para eventos</Eyebrow>
            <h2 className="mt-4 font-display text-4xl leading-tight font-semibold text-balance sm:text-5xl">Celebre con nosotros su próximo evento</h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-sand/85">Cumpleaños, bodas, graduaciones, reuniones de empresa. Nosotros ponemos la comida, el lugar y la atención; usted solo disfruta.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/eventos#cotizar" className={btn.primary}><CalendarDays className="size-4" /> Cotizar mi evento</Link>
              <Link href="/eventos" className={btn.ghost}>Ver eventos</Link>
            </div>
          </div>
          {nextEvent && (
            <Link href="/eventos" className="reveal group flex gap-5 rounded-3xl border border-amber/25 bg-night/70 p-5 backdrop-blur-md">
              <div className="relative aspect-square w-28 shrink-0 overflow-hidden rounded-2xl sm:w-36">
                <Image src={mediaUrl(nextEvent.image)} alt={nextEvent.title} fill sizes="144px" className="object-cover" />
              </div>
              <div className="flex flex-col justify-center">
                <span className="font-label text-xs uppercase tracking-[0.25em] text-amber">Próximo evento</span>
                <h3 className="mt-2 font-display text-2xl font-semibold">{nextEvent.title}</h3>
                <p className="mt-1 text-sm capitalize text-sand/80">{formatEventDate(nextEvent.starts_at).full}</p>
              </div>
            </Link>
          )}
        </div>
      </section>

      {/* ============ VISÍTENOS ============ */}
      <SocialFollow s={s} />

      <section className="s-visit bg-bark py-20 sm:py-28">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-5 lg:px-8">
          <div className="reveal lg:col-span-2">
            <Eyebrow>Visítenos</Eyebrow>
            <h2 className="mt-4 font-display text-4xl font-semibold sm:text-5xl">Le esperamos</h2>
            <p className="mt-4 text-sand/85">{s.address}</p>
            {s.address_note && <p className="text-sm text-sand/60">{s.address_note}</p>}
            <dl className="mt-8 divide-y divide-cream/10 rounded-3xl border border-cream/10 bg-night/50">
              {s.hours.map((h) => (
                <div key={h.label} className="flex items-center justify-between gap-4 px-5 py-4">
                  <dt className="text-sm text-sand/80">{h.label}</dt>
                  <dd className="text-right font-medium">{h.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <a href={s.maps_url ?? "#"} target="_blank" rel="noopener" className={btn.primary}><MapPin className="size-4" /> Cómo llegar</a>
              <a href={telHref(s.phone)} className={btn.ghost}><Phone className="size-4" /> {s.phone}</a>
            </div>
          </div>
          <div className="reveal min-h-80 overflow-hidden rounded-3xl border border-cream/10 lg:col-span-3">
            {s.maps_embed_url && (
              <iframe
                src={s.maps_embed_url}
                title="Ubicación del Restaurante Mi Choza en Google Maps"
                className="h-full min-h-80 w-full grayscale-[35%] contrast-110"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

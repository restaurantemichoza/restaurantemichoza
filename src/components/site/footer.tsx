"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock, LockKeyhole, Mail, MapPin, Phone } from "lucide-react";
import { L } from "./layout-variant";
import { useSite } from "@/lib/live";
import { formatWhatsapp, telHref, waHref } from "@/lib/format";
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from "@/components/ui/brand-icons";
import { NAV } from "./nav-links";
import { asset, mediaUrl } from "@/lib/format";

export function Footer() {
  const { settings: s, menus } = useSite();
  const socials = [
    { href: s.facebook_url, label: "Facebook", Icon: FacebookIcon },
    { href: s.instagram_url, label: "Instagram", Icon: InstagramIcon },
    { href: s.tiktok_url, label: "TikTok", Icon: TikTokIcon },
  ].filter((x) => x.href);

  const reserve = waHref(s.whatsapp, "Hola Mi Choza, quisiera hacer una reservación.");

  return (
    <>
    {/* Cierre propio de cada estructura */}
    <L show="cartel">
      <section className="scope-dark relative overflow-hidden border-t-4 border-amber bg-night py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-label text-sm uppercase tracking-[0.3em] text-amber">Abierto 24 horas · 7 días</p>
          <a href={reserve} target="_blank" rel="noopener" className="group mt-4 flex flex-wrap items-end justify-between gap-6">
            <span className="font-label text-[clamp(3rem,11vw,9rem)] leading-[0.85] font-bold uppercase text-cream transition group-hover:text-amber">
              ¿Nos vemos <span className="text-amber group-hover:text-cream">hoy?</span>
            </span>
            <span className="grid size-20 shrink-0 place-items-center rounded-full bg-amber text-ink shadow-[6px_6px_0_var(--color-ember)] transition group-hover:rotate-45 sm:size-28">
              <ArrowUpRight className="size-9 sm:size-12" />
            </span>
          </a>
        </div>
      </section>
    </L>
    <L show="dividido marco mosaico lateral">
      <section className="bg-night px-3 py-14 sm:px-6 sm:py-20">
        <div className="scope-dark relative isolate mx-auto max-w-7xl overflow-hidden rounded-[2rem] px-6 py-14 text-center sm:px-12 sm:py-20">
          <Image src={mediaUrl("venue/fachada-noche.webp")} alt="" fill sizes="100vw" className="-z-10 object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/80 to-night/50" />
          <p className="font-label text-xs uppercase tracking-[0.3em] text-amber">Le esperamos</p>
          <h2 className="mx-auto mt-4 max-w-3xl font-display text-4xl font-semibold leading-tight text-balance sm:text-6xl">Reserve su mesa en Mi Choza</h2>
          <p className="mx-auto mt-4 max-w-xl text-sand/85">{s.hours_summary}. Escríbanos y le confirmamos al momento.</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={reserve} target="_blank" rel="noopener" className="inline-flex items-center justify-center gap-2 rounded-full bg-amber px-7 py-4 font-label text-sm uppercase tracking-[0.14em] text-ink shadow-lg transition hover:-translate-y-0.5">
              <WhatsAppIcon className="size-4" /> Reservar por WhatsApp
            </a>
            <a href={telHref(s.phone)} className="inline-flex items-center justify-center gap-2 rounded-full border border-cream/25 px-7 py-4 font-label text-sm uppercase tracking-[0.14em] text-cream transition hover:border-amber hover:text-amber">
              <Phone className="size-4" /> {s.phone}
            </a>
          </div>
        </div>
      </section>
    </L>
    <L show="suiza">
      <section className="overflow-hidden border-t border-cream bg-night pt-10">
        <div className="mx-auto flex max-w-[90rem] flex-col gap-6 px-4 sm:flex-row sm:items-end sm:justify-between sm:px-8">
          <p className="max-w-md text-lg text-sand/85">{s.hours_summary}. Salida a Managua, Juigalpa, Chontales.</p>
          <a href={reserve} target="_blank" rel="noopener" className="inline-flex items-center gap-2 bg-amber px-6 py-4 font-medium text-ink">Reservar mesa <ArrowUpRight className="size-5" /></a>
        </div>
        <p className="mt-8 select-none whitespace-nowrap px-2 font-display text-[19vw] font-bold leading-[0.78] tracking-[-0.07em] text-cream" aria-hidden="true">Mi Choza<span className="text-amber">.</span></p>
      </section>
    </L>
    <L show="pizarra">
      <section className="bg-night px-3 pb-10 pt-4 sm:px-6">
        <a href={reserve} target="_blank" rel="noopener" className="board scope-dark mx-auto block max-w-7xl rounded-[1.25rem] px-6 py-12 text-center">
          <p className="font-hand text-5xl text-amber sm:text-6xl">¿Qué se le antoja hoy?</p>
          <p className="mx-auto mt-3 max-w-xl text-sand/85">Escríbanos por WhatsApp y se lo preparamos. {s.hours_summary}.</p>
          <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-amber px-7 py-3.5 font-label text-sm uppercase tracking-[0.14em] text-ink"><WhatsAppIcon className="size-4" /> Pedir por WhatsApp</span>
        </a>
      </section>
    </L>
    <L show="retro">
      <section className="checker-top bg-ember py-14 text-center">
        <p className="font-display text-5xl text-white sm:text-7xl [text-shadow:3px_3px_0_rgb(0_0_0/0.25)]">¡Vuelva pronto!</p>
        <a href={reserve} target="_blank" rel="noopener" className="retro-btn mt-7 bg-cream text-night"><WhatsAppIcon className="size-4" /> Reservar por WhatsApp</a>
      </section>
    </L>
    <footer className="ftr scope-dark grain relative mt-0 border-t border-amber/10 bg-bark pb-24 md:pb-0">
      <div className="ftr-grid mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="ftr-brand space-y-5">
          <Image src={asset("/brand/logo-full.webp")} alt="Restaurante Mi Choza — Nicaragua limpia y verde" width={709} height={264} className="h-auto w-56" />
          <p className="text-sm leading-relaxed text-sand/80">{s.tagline}. Sabor chontaleño desde {s.founded_year ?? 1992}.</p>
          {socials.length > 0 && (
            <div className="flex gap-2">
              {socials.map(({ href, label, Icon }) => (
                <a key={label} href={href!} target="_blank" rel="noopener" aria-label={label} className="grid size-10 place-items-center rounded-full border border-cream/15 text-cream/80 transition hover:border-amber hover:text-amber">
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="font-label text-xs uppercase tracking-[0.25em] text-amber">Visítenos</h2>
          <ul className="mt-5 space-y-4 text-sm text-sand/90">
            <li className="flex gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-amber" /><span>{s.address}{s.address_note ? <><br /><span className="text-sand/60">{s.address_note}</span></> : null}</span></li>
            <li className="flex gap-3"><Clock className="mt-0.5 size-4 shrink-0 text-amber" /><span>{s.hours_summary}</span></li>
            <li className="flex gap-3"><Phone className="mt-0.5 size-4 shrink-0 text-amber" /><a className="hover:text-amber" href={telHref(s.phone)}>{s.phone}</a></li>
            <li className="flex gap-3"><WhatsAppIcon className="mt-0.5 size-4 shrink-0 text-amber" /><a className="hover:text-amber" href={waHref(s.whatsapp)} target="_blank" rel="noopener">{formatWhatsapp(s.whatsapp)}</a></li>
            {s.email && <li className="flex gap-3"><Mail className="mt-0.5 size-4 shrink-0 text-amber" /><a className="break-all hover:text-amber" href={`mailto:${s.email}`}>{s.email}</a></li>}
          </ul>
        </div>

        <div>
          <h2 className="font-label text-xs uppercase tracking-[0.25em] text-amber">Nuestros menús</h2>
          <ul className="mt-5 space-y-3 text-sm">
            {menus.map((m) => (
              <li key={m.id}><Link className="text-sand/90 hover:text-amber" href={`/menu/${m.slug}`}>{m.name}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-label text-xs uppercase tracking-[0.25em] text-amber">Explorar</h2>
          <ul className="mt-5 grid grid-cols-2 gap-3 text-sm lg:grid-cols-1">
            {NAV.slice(1).map((n) => (
              <li key={n.href}><Link className="text-sand/90 hover:text-amber" href={n.href}>{n.label}</Link></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-cream/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-sand/60 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {s.name}. {s.slogan}.</p>
          {s.payment_note && <p>{s.payment_note}</p>}
          <Link href="/admin" className="inline-flex items-center gap-1.5 self-start rounded-full border border-cream/15 px-3 py-1.5 text-sand/80 transition hover:border-amber hover:text-amber sm:self-auto">
            <LockKeyhole className="size-3.5" /> Acceso administrativo
          </Link>
        </div>
      </div>
    </footer>
    </>
  );
}

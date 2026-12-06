"use client";
import Image from "next/image";
import Link from "next/link";
import { Clock, LockKeyhole, Mail, MapPin, Phone } from "lucide-react";
import { useSite } from "@/lib/live";
import { formatWhatsapp, telHref, waHref } from "@/lib/format";
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from "@/components/ui/brand-icons";
import { NAV } from "./nav-links";
import { asset } from "@/lib/format";

export function Footer() {
  const { settings: s, menus } = useSite();
  const socials = [
    { href: s.facebook_url, label: "Facebook", Icon: FacebookIcon },
    { href: s.instagram_url, label: "Instagram", Icon: InstagramIcon },
    { href: s.tiktok_url, label: "TikTok", Icon: TikTokIcon },
  ].filter((x) => x.href);

  return (
    <footer className="scope-dark grain relative mt-0 border-t border-amber/10 bg-bark pb-24 md:pb-0">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="space-y-5">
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
  );
}

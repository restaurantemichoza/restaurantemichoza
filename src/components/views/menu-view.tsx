"use client";
import Image from "next/image";
import Link from "next/link";
import { CreditCard, Info } from "lucide-react";
import { mediaUrl, waHref } from "@/lib/format";
import { Eyebrow, btn } from "@/components/ui/section";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { MenuBrowser } from "@/components/site/menu-browser";
import { useLive, useSite } from "@/lib/live";
import { qMenu } from "@/lib/queries";
import type { MenuWithCategories } from "@/lib/types";

export function MenuView({ initial }: { initial: MenuWithCategories }) {
  const { settings: s, menus } = useSite();
  const menu = useLive(initial, async (sb) => (await qMenu(sb, initial.slug)) ?? initial);
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://michozarestaurante.com";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Menu",
    name: menu.name,
    url: `${site}/menu/${menu.slug}`,
    hasMenuSection: menu.menu_categories.map((c) => ({
      "@type": "MenuSection",
      name: c.name,
      hasMenuItem: c.menu_items.map((i) => ({
        "@type": "MenuItem",
        name: i.name,
        description: i.description ?? undefined,
        ...(i.price !== null ? { offers: { "@type": "Offer", price: i.price, priceCurrency: "NIO" } } : {}),
      })),
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className="page-hero relative isolate overflow-hidden pb-10 pt-14 sm:pt-20">
        <Image src={mediaUrl(menu.cover_image)} alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-40" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-night/60 via-night/85 to-night" />
        <div className="page-hero-in mx-auto max-w-5xl px-4 sm:px-6">
          <Eyebrow>{menu.subtitle ?? "Menú"}</Eyebrow>
          <h1 className="page-title mt-4 font-display text-5xl leading-none font-semibold tracking-tight sm:text-7xl">{menu.name}</h1>
          {menu.description && <p className="mt-5 max-w-2xl text-lg text-sand/85">{menu.description}</p>}
          <nav aria-label="Otros menús" className="no-scrollbar -mx-4 mt-8 flex gap-2 overflow-x-auto px-4">
            {menus.map((m) => (
              <Link
                key={m.id}
                href={`/menu/${m.slug}`}
                aria-current={m.slug === menu.slug ? "page" : undefined}
                className={`shrink-0 rounded-full border px-5 py-2.5 font-label text-sm uppercase tracking-[0.12em] transition ${
                  m.slug === menu.slug ? "border-amber bg-amber text-ink" : "border-cream/20 text-cream/85 hover:border-amber hover:text-amber"
                }`}
              >
                {m.name}
              </Link>
            ))}
          </nav>
          {menu.info && (
            <p className="mt-6 flex gap-3 rounded-2xl border border-amber/25 bg-amber/10 p-4 text-sm leading-relaxed text-sand">
              <Info className="mt-0.5 size-4 shrink-0 text-amber" />
              {menu.info}
            </p>
          )}
        </div>
      </section>

      <MenuBrowser categories={menu.menu_categories} />

      <section className="mx-auto max-w-5xl px-4 pb-24 sm:px-6">
        <div className="flex flex-col gap-6 rounded-3xl border border-cream/10 bg-bark p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h2 className="font-display text-2xl font-semibold">¿Listo para ordenar?</h2>
            {s.payment_note && <p className="mt-2 flex gap-2 text-sm text-sand/75"><CreditCard className="mt-0.5 size-4 shrink-0 text-amber" />{s.payment_note}</p>}
            <p className="mt-1 text-xs text-sand/50">Precios en córdobas (C$). Sujetos a cambio sin previo aviso.</p>
          </div>
          <a href={waHref(s.whatsapp, `Hola, quisiera ordenar del menú ${menu.name}.`)} target="_blank" rel="noopener" className={btn.whatsapp}>
            <WhatsAppIcon className="size-4" /> Ordenar por WhatsApp
          </a>
        </div>
      </section>
    </>
  );
}

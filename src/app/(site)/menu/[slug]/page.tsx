import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CreditCard, Info } from "lucide-react";
import { getMenu, getMenus, getSettings } from "@/lib/data";
import { mediaUrl, waHref } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { Eyebrow, btn } from "@/components/ui/section";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { MenuBrowser } from "@/components/site/menu-browser";

export async function generateStaticParams() {
  const menus = await getMenus();
  return menus.length ? menus.map((m) => ({ slug: m.slug })) : [{ slug: "mi-choza" }];
}

export async function generateMetadata({ params }: PageProps<"/menu/[slug]">) {
  const { slug } = await params;
  const menu = await getMenu(slug);
  if (!menu) return {};
  return pageMetadata({
    title: `Menú ${menu.name}`,
    description: `${menu.description ?? ""} Precios actualizados del menú ${menu.name} en Juigalpa, Chontales.`.trim(),
    path: `/menu/${slug}`,
    image: menu.cover_image,
  });
}

export default function MenuPage({ params }: PageProps<"/menu/[slug]">) {
  return (
    <Suspense fallback={<MenuSkeleton />}>
      <MenuContent params={params} />
    </Suspense>
  );
}

function MenuSkeleton() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse px-4 pb-24 pt-14 sm:px-6 sm:pt-20">
      <div className="h-4 w-40 rounded bg-cream/10" />
      <div className="mt-5 h-16 w-3/4 rounded-xl bg-cream/10" />
      <div className="mt-6 h-5 w-2/3 rounded bg-cream/10" />
      <div className="mt-12 space-y-4">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-20 rounded-2xl bg-cream/5" />)}</div>
    </div>
  );
}

async function MenuContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [menu, menus, s] = await Promise.all([getMenu(slug), getMenus(), getSettings()]);
  if (!menu) notFound();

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
      <section className="relative isolate overflow-hidden pb-10 pt-14 sm:pt-20">
        <Image src={mediaUrl(menu.cover_image)} alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-40" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-night/60 via-night/85 to-night" />
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <Eyebrow>{menu.subtitle ?? "Menú"}</Eyebrow>
          <h1 className="mt-4 font-display text-5xl leading-none font-semibold tracking-tight sm:text-7xl">{menu.name}</h1>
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

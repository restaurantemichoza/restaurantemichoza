import { notFound } from "next/navigation";
import { getMenu, getMenus } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { MenuView } from "@/components/views/menu-view";

export const dynamicParams = false;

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

export default async function MenuPage({ params }: PageProps<"/menu/[slug]">) {
  const { slug } = await params;
  const menu = await getMenu(slug);
  if (!menu) notFound();
  return <MenuView initial={menu} />;
}

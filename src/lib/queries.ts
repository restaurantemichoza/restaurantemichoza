import type { SupabaseClient } from "@supabase/supabase-js";
import type { Carta, EventRow, GalleryImage, Menu, MenuItem, MenuWithCategories, Promotion, Settings, Space } from "./types";

/**
 * Consultas públicas. Se usan en dos momentos:
 *  1. Al compilar (GitHub Actions) para generar el HTML estático (rápido y bueno para Google).
 *  2. En el navegador del visitante, para mostrar siempre los datos más recientes del panel.
 */

export async function qSettings(sb: SupabaseClient): Promise<Settings> {
  const { data, error } = await sb.from("site_settings").select("*").eq("id", 1).single();
  if (error) throw error;
  return data as Settings;
}

export async function qMenus(sb: SupabaseClient): Promise<Menu[]> {
  const { data, error } = await sb.from("menus").select("*").eq("active", true).order("sort");
  if (error) throw error;
  return data as Menu[];
}

export async function qCartas(sb: SupabaseClient): Promise<Carta[]> {
  const { data, error } = await sb.from("menu_cartas").select("*").eq("active", true).order("sort");
  if (error) throw error;
  return data as Carta[];
}

export async function qMenu(sb: SupabaseClient, slug: string): Promise<MenuWithCategories | null> {
  const { data, error } = await sb
    .from("menus")
    .select("*, menu_categories(*, menu_items(*))")
    .eq("slug", slug)
    .eq("active", true)
    .eq("menu_categories.active", true)
    .order("sort", { referencedTable: "menu_categories" })
    .order("sort", { referencedTable: "menu_categories.menu_items" })
    .maybeSingle();
  if (error) throw error;
  return data as MenuWithCategories | null;
}

export type FeaturedItem = MenuItem & { menu_slug: string; menu_name: string };

export async function qFeatured(sb: SupabaseClient): Promise<FeaturedItem[]> {
  const { data, error } = await sb
    .from("menu_items")
    .select("*, menu_categories!inner(active, menus!inner(slug, name, active))")
    .eq("is_featured", true)
    .eq("is_available", true)
    .eq("menu_categories.active", true)
    .eq("menu_categories.menus.active", true)
    .order("sort")
    .limit(12);
  if (error) throw error;
  type Row = MenuItem & { menu_categories: { menus: { slug: string; name: string } } };
  return (data as unknown as Row[]).map(({ menu_categories, ...item }) => ({
    ...item,
    menu_slug: menu_categories.menus.slug,
    menu_name: menu_categories.menus.name,
  }));
}

export async function qPromotions(sb: SupabaseClient): Promise<Promotion[]> {
  const { data, error } = await sb.from("active_promotions").select("*").order("sort");
  if (error) throw error;
  return data as Promotion[];
}

export type EventsSplit = { upcoming: EventRow[]; past: EventRow[] };

export async function qEvents(sb: SupabaseClient): Promise<EventsSplit> {
  const { data, error } = await sb.from("public_events").select("*").order("starts_at", { ascending: true });
  if (error) throw error;
  const rows = data as EventRow[];
  return { upcoming: rows.filter((e) => e.upcoming), past: rows.filter((e) => !e.upcoming).reverse() };
}

export async function qSpaces(sb: SupabaseClient): Promise<Space[]> {
  const { data, error } = await sb.from("spaces").select("*").eq("active", true).order("sort");
  if (error) throw error;
  return data as Space[];
}

export async function qGallery(sb: SupabaseClient): Promise<GalleryImage[]> {
  const { data, error } = await sb.from("gallery_images").select("*").eq("active", true).order("sort");
  if (error) throw error;
  return data as GalleryImage[];
}

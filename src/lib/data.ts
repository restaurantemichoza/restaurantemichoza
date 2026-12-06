import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { publicClient } from "./supabase/public";
import type { EventRow, GalleryImage, Menu, MenuItem, MenuWithCategories, Promotion, Settings, Space } from "./types";

export const CONTENT_TAG = "content";

function tag() {
  cacheLife("hours");
  cacheTag(CONTENT_TAG);
}

export async function getSettings(): Promise<Settings> {
  "use cache";
  tag();
  const { data, error } = await publicClient().from("site_settings").select("*").eq("id", 1).single();
  if (error) throw error;
  return data as Settings;
}

export async function getMenus(): Promise<Menu[]> {
  "use cache";
  tag();
  const { data, error } = await publicClient().from("menus").select("*").eq("active", true).order("sort");
  if (error) throw error;
  return data as Menu[];
}

export async function getMenu(slug: string): Promise<MenuWithCategories | null> {
  "use cache";
  tag();
  const { data, error } = await publicClient()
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

export async function getFeaturedItems(): Promise<FeaturedItem[]> {
  "use cache";
  tag();
  const { data, error } = await publicClient()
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

export async function getPromotions(): Promise<Promotion[]> {
  "use cache";
  tag();
  const { data, error } = await publicClient().from("active_promotions").select("*").order("sort");
  if (error) throw error;
  return data as Promotion[];
}

export async function getEvents(): Promise<{ upcoming: EventRow[]; past: EventRow[] }> {
  "use cache";
  tag();
  const { data, error } = await publicClient().from("public_events").select("*").order("starts_at", { ascending: true });
  if (error) throw error;
  const rows = data as EventRow[];
  return { upcoming: rows.filter((e) => e.upcoming), past: rows.filter((e) => !e.upcoming).reverse() };
}

export async function getSpaces(): Promise<Space[]> {
  "use cache";
  tag();
  const { data, error } = await publicClient().from("spaces").select("*").eq("active", true).order("sort");
  if (error) throw error;
  return data as Space[];
}

export async function getGallery(): Promise<GalleryImage[]> {
  "use cache";
  tag();
  const { data, error } = await publicClient().from("gallery_images").select("*").eq("active", true).order("sort");
  if (error) throw error;
  return data as GalleryImage[];
}

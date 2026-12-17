import "server-only";
import { cache } from "react";
import { publicClient } from "./supabase/public";
import * as q from "./queries";

/** Lecturas en tiempo de compilación (generan el HTML estático). */
export type { FeaturedItem, EventsSplit } from "./queries";

export const getSettings = cache(() => q.qSettings(publicClient()));
export const getMenus = cache(() => q.qMenus(publicClient()));
export const getCartas = cache(() => q.qCartas(publicClient()));
export const getMenu = cache((slug: string) => q.qMenu(publicClient(), slug));
export const getFeaturedItems = cache(() => q.qFeatured(publicClient()));
export const getPromotions = cache(() => q.qPromotions(publicClient()));
export const getEvents = cache(() => q.qEvents(publicClient()));
export const getSpaces = cache(() => q.qSpaces(publicClient()));
export const getGallery = cache(() => q.qGallery(publicClient()));

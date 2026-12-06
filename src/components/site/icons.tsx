import { Fish, Mic, Mountain, PartyPopper, Sparkles, Tv, Utensils, type LucideIcon } from "lucide-react";

export const SPACE_ICONS: Record<string, LucideIcon> = {
  utensils: Utensils,
  mountain: Mountain,
  tv: Tv,
  mic: Mic,
  fish: Fish,
  party: PartyPopper,
  sparkles: Sparkles,
};
export const SPACE_ICON_OPTIONS = Object.keys(SPACE_ICONS);

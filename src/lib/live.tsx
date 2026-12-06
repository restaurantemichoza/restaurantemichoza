"use client";
import { createContext, use, useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { publicClient } from "./supabase/public";
import { qMenus, qSettings } from "./queries";
import type { Menu, Settings } from "./types";

/**
 * Muestra primero los datos con que se generó la página y, al abrirla,
 * los actualiza desde Supabase. Así los cambios del panel se ven al instante.
 */
export function useLive<T>(initial: T, load: (sb: SupabaseClient) => Promise<T>): T {
  const [data, setData] = useState(initial);
  useEffect(() => {
    let alive = true;
    load(publicClient())
      .then((d) => alive && setData(d))
      .catch((e) => console.warn("No se pudieron actualizar los datos", e));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return data;
}

type SiteData = { settings: Settings; menus: Menu[] };
const SiteCtx = createContext<SiteData | null>(null);

export function SiteProvider({ initial, children }: { initial: SiteData; children: React.ReactNode }) {
  const data = useLive(initial, async (sb) => {
    const [settings, menus] = await Promise.all([qSettings(sb), qMenus(sb)]);
    return { settings, menus };
  });
  return <SiteCtx value={data}>{children}</SiteCtx>;
}

export function useSite(): SiteData {
  const v = use(SiteCtx);
  if (!v) throw new Error("useSite fuera de SiteProvider");
  return v;
}

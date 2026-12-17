"use client";
import { useEffect, useState } from "react";
import type { RealtimeChannel, SupabaseClient } from "@supabase/supabase-js";

/** Canal de Realtime donde cada visitante con la página abierta se anuncia */
export const ONLINE_CHANNEL = "sitio-en-linea";
/** Este navegador pertenece al personal: sus visitas no se cuentan */
export const STAFF_FLAG = "mz_staff";
const VISITOR_KEY = "mz_vid";

export type Device = "movil" | "tableta" | "computadora";
export type OnlineVisitor = { key: string; path: string; device: Device; since: string };

export function visitorId(): string {
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id || !/^[A-Za-z0-9-]{8,64}$/.test(id)) {
      id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return `v-${Math.random().toString(36).slice(2, 14)}`;
  }
}

export function detectDevice(): Device {
  const ua = navigator.userAgent;
  const iPadOS = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || iPadOS) return "tableta";
  if (/Android/i.test(ua) && !/Mobi/i.test(ua)) return "tableta";
  if (/Mobi|iPhone|iPod|Android|Windows Phone/i.test(ua)) return "movil";
  return "computadora";
}

/** Nombre legible de una página del sitio */
export function pageLabel(path: string): string {
  const clean = path.replace(/\/+$/, "") || "/";
  const fixed: Record<string, string> = { "/": "Inicio", "/menu": "Menú", "/promociones": "Promociones", "/eventos": "Eventos", "/galeria": "Galería", "/contacto": "Contacto", "/videos": "Videos" };
  if (fixed[clean]) return fixed[clean];
  // Cartas del código QR (incluye las direcciones de los QR impresos del sitio anterior)
  const qr: Record<string, string> = {
    "/menu-mi-choza-2": "Mi Choza", "/menu-sport-bar-2": "Sports Bar", "/menu-ta-rico": "Ta' Rico", "/elementor-236": "Ta' Rico",
    "/menu-runway-2": "Runway", "/carta": "Mi Choza", "/carta/mi-choza": "Mi Choza", "/carta/sports-bar": "Sports Bar",
    "/carta/ta-rico": "Ta' Rico", "/carta/runway": "Runway",
  };
  if (qr[clean]) return `Menú QR · ${qr[clean]}`;
  if (clean.startsWith("/carta/")) return `Menú QR · ${clean.slice(7)}`;
  const m = clean.match(/^\/menu\/(.+)$/);
  if (m) return `Menú · ${decodeURIComponent(m[1]).replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase())}`;
  return clean;
}

export const DEVICE_LABEL: Record<Device, string> = { movil: "Celular", tableta: "Tableta", computadora: "Computadora" };

/** País aproximado según la zona horaria del navegador (no se guarda la IP) */
const ZONES: Record<string, string> = {
  "America/Managua": "Nicaragua", "America/Costa_Rica": "Costa Rica", "America/Tegucigalpa": "Honduras", "America/El_Salvador": "El Salvador",
  "America/Guatemala": "Guatemala", "America/Panama": "Panamá", "America/Mexico_City": "México", "America/Cancun": "México", "America/Monterrey": "México",
  "America/Bogota": "Colombia", "America/Lima": "Perú", "America/Caracas": "Venezuela", "America/Santiago": "Chile", "America/Argentina/Buenos_Aires": "Argentina",
  "America/Guayaquil": "Ecuador", "America/Santo_Domingo": "Rep. Dominicana", "America/Havana": "Cuba", "America/Puerto_Rico": "Puerto Rico",
  "America/New_York": "Estados Unidos", "America/Chicago": "Estados Unidos", "America/Denver": "Estados Unidos", "America/Los_Angeles": "Estados Unidos",
  "America/Phoenix": "Estados Unidos", "America/Detroit": "Estados Unidos", "America/Indiana/Indianapolis": "Estados Unidos", "America/Toronto": "Canadá",
  "America/Vancouver": "Canadá", "America/Sao_Paulo": "Brasil", "Europe/Madrid": "España", "Europe/London": "Reino Unido", "Europe/Paris": "Francia",
  "Europe/Berlin": "Alemania", "Europe/Rome": "Italia", "Europe/Amsterdam": "Países Bajos", "Europe/Zurich": "Suiza", "Europe/Lisbon": "Portugal",
};
export function zoneCountry(tz: string): string {
  if (!tz) return "Sin dato";
  if (ZONES[tz]) return ZONES[tz];
  const region = tz.split("/")[0];
  return region === "Europe" ? "Europa (otro)" : region === "Asia" ? "Asia" : region === "America" ? "América (otro)" : "Otro";
}

/** Personas con el sitio abierto en este momento, en vivo */
export function useOnline(sb: SupabaseClient) {
  const [list, setList] = useState<OnlineVisitor[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const ch: RealtimeChannel = sb.channel(ONLINE_CHANNEL);
    const sync = () => {
      const state = ch.presenceState<{ path?: string; device?: Device; since?: string }>();
      const out: OnlineVisitor[] = [];
      for (const [key, metas] of Object.entries(state)) {
        // una persona puede tener varias pestañas: se toma la más reciente
        const m = metas[metas.length - 1];
        if (!m?.path) continue;
        out.push({ key, path: m.path, device: m.device ?? "computadora", since: m.since ?? new Date().toISOString() });
      }
      setList(out);
    };
    ch.on("presence", { event: "sync" }, sync).subscribe((status) => {
      if (status === "SUBSCRIBED") setReady(true);
    });
    return () => {
      sb.removeChannel(ch);
    };
  }, [sb]);
  return { online: list, ready };
}

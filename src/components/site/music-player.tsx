"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, Music2, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX, X } from "lucide-react";
import { publicClient } from "@/lib/supabase/public";
import { mediaUrl } from "@/lib/format";
import { MUSIC_OFF_KEY, parseMusicLink } from "@/lib/music";
import type { Playlist, Track } from "@/lib/types";

/**
 * Música de la página: la lista que el dueño eligió en Panel → Música.
 * - Enlace de Spotify/YouTube: botón flotante que abre su reproductor oficial.
 * - Canciones propias: reproductor propio; si el dueño lo activó, empieza con el
 *   primer toque del visitante (los navegadores no permiten sonar antes).
 * Sigue sonando al cambiar de sección, porque vive en el diseño común del sitio.
 */
export function MusicPlayer() {
  const [list, setList] = useState<Playlist | null>(null);

  useEffect(() => {
    let alive = true;
    publicClient()
      .from("music_playlists")
      .select("id,name,kind,url,tracks,active,autoplay,shuffle,sort")
      .eq("active", true)
      .maybeSingle()
      .then(({ data }) => alive && data && setList(data as Playlist), () => {});
    return () => { alive = false; };
  }, []);

  if (!list) return null;
  if (list.kind === "link") return parseMusicLink(list.url) ? <LinkPlayer list={list} /> : null;
  return list.tracks.length ? <FilesPlayer list={list} /> : null;
}

/** Posición: sobre la barra inferior en celulares, en la esquina en computadora */
const DOCK = "fixed left-3 z-[45] bottom-[calc(4.6rem+env(safe-area-inset-bottom))] md:bottom-5 md:left-5";

function Equalizer({ on }: { on: boolean }) {
  return (
    <span className={`music-eq ${on ? "music-eq-on" : ""}`} aria-hidden>
      <i /><i /><i />
    </span>
  );
}

function LinkPlayer({ list }: { list: Playlist }) {
  const info = parseMusicLink(list.url)!;
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false); // el reproductor se carga solo cuando el visitante lo abre
  return (
    <div className={`${DOCK} scope-dark`}>
      {/* Panel: se oculta sin desmontarse para que la música siga sonando */}
      <div
        className={`mb-2 w-[min(22rem,calc(100vw-1.5rem))] origin-bottom-left overflow-hidden rounded-2xl border border-amber/25 bg-night/95 shadow-2xl backdrop-blur-xl transition duration-300 ${open ? "scale-100 opacity-100" : "pointer-events-none absolute bottom-full scale-95 opacity-0"}`}
        aria-hidden={!open}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-2.5">
          <p className="min-w-0 truncate text-sm font-semibold text-cream"><Music2 className="mr-1.5 inline size-4 text-amber" />{list.name}</p>
          <button type="button" onClick={() => setOpen(false)} className="rounded-full p-1.5 text-cream/70 hover:bg-white/10" aria-label="Minimizar música"><ChevronDown className="size-5" /></button>
        </div>
        {loaded && (
          <iframe
            title={`Música: ${list.name}`}
            src={info.embed}
            className="block w-full border-0"
            style={{ height: info.height }}
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        )}
        <p className="px-4 py-2 text-[0.7rem] leading-snug text-cream/55">Toque ▶ en el reproductor. {info.provider === "spotify" ? "Con su cuenta de Spotify escucha las canciones completas." : ""}</p>
      </div>
      <button
        type="button"
        onClick={() => { setLoaded(true); setOpen((o) => !o); }}
        className="flex h-12 items-center gap-2 rounded-full border border-amber/40 bg-night/90 px-2 text-sm sm:pl-3 sm:pr-4 font-semibold text-cream shadow-xl backdrop-blur-xl transition hover:border-amber"
        aria-expanded={open}
        aria-label={`Música: ${list.name}`}
      >
        <span className="grid size-8 place-items-center rounded-full bg-amber text-ink"><Music2 className="size-4" /></span>
        <span className="hidden max-w-[9.5rem] truncate sm:inline">{list.name}</span>
      </button>
    </div>
  );
}

function shuffled<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

function FilesPlayer({ list }: { list: Playlist }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [order] = useState<Track[]>(() => (list.shuffle ? shuffled(list.tracks) : list.tracks));
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const track = order[i % order.length];

  const play = useCallback(() => { audio.current?.play().then(() => setPlaying(true), () => setPlaying(false)); }, []);
  const pause = () => { audio.current?.pause(); setPlaying(false); try { sessionStorage.setItem(MUSIC_OFF_KEY, "1"); } catch {} };
  const go = (d: number) => { setI((k) => (k + d + order.length) % order.length); };

  // Al cambiar de canción, seguir sonando si ya sonaba
  const wasPlaying = useRef(false);
  useEffect(() => { wasPlaying.current = playing; }, [playing]);
  useEffect(() => { if (wasPlaying.current) play(); }, [i, play]);

  // Empezar con el primer toque del visitante (si el dueño lo activó y el visitante no la apagó antes)
  useEffect(() => {
    if (!list.autoplay) return;
    try { if (sessionStorage.getItem(MUSIC_OFF_KEY)) return; } catch {}
    const start = (e: Event) => {
      if ((e.target as HTMLElement | null)?.closest?.("[data-music-player]")) return; // lo maneja el propio botón
      play();
      off();
    };
    const off = () => ["pointerdown", "keydown", "touchend"].forEach((t) => window.removeEventListener(t, start, true));
    ["pointerdown", "keydown", "touchend"].forEach((t) => window.addEventListener(t, start, { capture: true, passive: true }));
    return off;
  }, [list.autoplay, play]);

  if (hidden) return null;

  return (
    <div className={`${DOCK} scope-dark`} data-music-player>
      <audio
        ref={audio}
        src={mediaUrl(track.path)}
        preload="none"
        muted={muted}
        onEnded={() => go(1)}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
      />
      <div className="flex items-center gap-1 rounded-full border border-amber/40 bg-night/92 p-1.5 pr-2.5 text-cream shadow-xl backdrop-blur-xl">
        <button
          type="button"
          onClick={() => (playing ? pause() : (play(), (() => { try { sessionStorage.removeItem(MUSIC_OFF_KEY); } catch {} })()))}
          className="grid size-10 shrink-0 place-items-center rounded-full bg-amber text-ink transition hover:bg-amber-2"
          aria-label={playing ? "Pausar música" : "Escuchar música"}
        >
          {playing ? <Pause className="size-5" /> : <Play className="ml-0.5 size-5" />}
        </button>
        <button type="button" onClick={() => setOpen((o) => !o)} className="flex min-w-0 items-center gap-2 rounded-full px-2 py-1 text-left" aria-expanded={open} aria-label="Ver controles de música">
          <Equalizer on={playing} />
          <span className={`min-w-0 leading-tight ${open ? "" : "hidden sm:block"}`}>
            <span className="block max-w-[8.5rem] truncate text-[0.8rem] font-semibold sm:max-w-[12rem]">{playing ? track.title : list.name}</span>
            <span className="block text-[0.65rem] uppercase tracking-[0.14em] text-amber">{playing ? list.name : "Música"}</span>
          </span>
        </button>
        {open && (
          <span className="flex items-center">
            {order.length > 1 && <button type="button" onClick={() => go(-1)} className="rounded-full p-2 hover:bg-white/10" aria-label="Canción anterior"><SkipBack className="size-4" /></button>}
            {order.length > 1 && <button type="button" onClick={() => go(1)} className="rounded-full p-2 hover:bg-white/10" aria-label="Siguiente canción"><SkipForward className="size-4" /></button>}
            <button type="button" onClick={() => setMuted((m) => !m)} className="rounded-full p-2 hover:bg-white/10" aria-label={muted ? "Activar sonido" : "Silenciar"}>{muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}</button>
            <button type="button" onClick={() => { pause(); setHidden(true); }} className="rounded-full p-2 text-cream/60 hover:bg-white/10" aria-label="Cerrar música"><X className="size-4" /></button>
          </span>
        )}
      </div>
    </div>
  );
}

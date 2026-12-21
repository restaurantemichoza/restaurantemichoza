"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Info, Link2, LoaderCircle, Music2, Pause, Play, Plus, Square, Trash2, Upload } from "lucide-react";
import { useAdmin } from "@/components/admin/admin-context";
import { Badge, Button, Field, Modal, PageHeader, Spinner, Toggle, inputCls } from "@/components/admin/ui";
import { mediaUrl, slugify } from "@/lib/format";
import { parseMusicLink, titleFromFile } from "@/lib/music";
import type { Playlist, Track } from "@/lib/types";

const IDEAS = ["Navidad", "Verano", "Fin de semana", "Noche romántica", "Fiestas patrias", "Día de las madres"];
const MAX_MB = 20;

export default function MusicaPage() {
  const { sb, toast } = useAdmin();
  const [lists, setLists] = useState<Playlist[] | null>(null);
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await sb.from("music_playlists").select("*").order("sort").order("created_at");
    if (error) return toast(error.message, "error");
    setLists(data as Playlist[]);
  }, [sb, toast]);
  useEffect(() => { load(); }, [load]);

  const save = async (id: string, patch: Partial<Playlist>, ok?: string) => {
    const { error } = await sb.from("music_playlists").update(patch).eq("id", id);
    if (error) { toast(error.message, "error"); return false; }
    setLists((ls) => ls?.map((l) => (l.id === id ? { ...l, ...patch } : l)) ?? ls);
    if (ok) toast(ok);
    return true;
  };

  const playNow = async (l: Playlist | null) => {
    if (l?.kind === "link" && !parseMusicLink(l.url)) return toast("Primero pegue un enlace válido de Spotify o YouTube.", "error");
    if (l?.kind === "files" && !l.tracks.length) return toast("Primero suba al menos una canción.", "error");
    setBusy(l?.id ?? "stop");
    const { error } = await sb.rpc("play_playlist", { p_id: l?.id ?? null });
    setBusy(null);
    if (error) return toast(error.message, "error");
    setLists((ls) => ls?.map((x) => ({ ...x, active: !!l && x.id === l.id })) ?? ls);
    toast(l ? `Ahora suena “${l.name}” en la página` : "Música apagada en la página");
  };

  const remove = async (l: Playlist) => {
    if (!confirm(`¿Eliminar la lista “${l.name}”?${l.tracks.length ? " También se borrarán sus canciones." : ""}`)) return;
    const { error } = await sb.from("music_playlists").delete().eq("id", l.id);
    if (error) return toast(error.message, "error");
    if (l.tracks.length) await sb.storage.from("media").remove(l.tracks.map((t) => t.path));
    setLists((ls) => ls?.filter((x) => x.id !== l.id) ?? ls);
    toast("Lista eliminada");
  };

  if (!lists) return <Spinner />;
  const active = lists.find((l) => l.active);

  return (
    <>
      <PageHeader
        title="Música de la página"
        description="Arme varias listas (por temporada u ocasión) y elija con un clic cuál suena en la página."
        actions={<Button onClick={() => setCreating(true)}><Plus className="size-4" /> Nueva lista</Button>}
      />

      {/* Estado actual */}
      <div className={`mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 ${active ? "bg-emerald-600 text-white" : "border border-slate-200 bg-white text-slate-700"}`}>
        <div className="flex items-center gap-3">
          <span className={`grid size-11 place-items-center rounded-full ${active ? "bg-white/20" : "bg-slate-100"}`}><Music2 className="size-5" /></span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider opacity-80">Sonando en la página</p>
            <p className="text-lg font-bold">{active ? active.name : "Ninguna lista. La página está sin música."}</p>
          </div>
        </div>
        {active && (
          <button type="button" onClick={() => playNow(null)} disabled={!!busy} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-white/15 px-4 text-sm font-semibold hover:bg-white/25 disabled:opacity-50">
            <Square className="size-4" /> Apagar la música
          </button>
        )}
      </div>

      <div className="mb-6 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
        <Info className="mt-0.5 size-5 shrink-0" />
        <div className="space-y-1">
          <p><b>Para canciones conocidas, use un enlace de Spotify o YouTube.</b> Suenan desde su reproductor oficial, que ya paga los derechos de autor.</p>
          <p>Suba archivos MP3 <b>solo</b> si la música es propia, tiene licencia para negocio o es libre de derechos.</p>
        </div>
      </div>

      {lists.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-10 text-center">
          <Music2 className="mx-auto size-10 text-slate-400" />
          <p className="mt-3 text-lg font-semibold">Aún no hay listas de música</p>
          <p className="mt-1 text-sm text-slate-500">Cree la primera, por ejemplo “Navidad”, y póngala a sonar con un clic.</p>
          <Button className="mt-5" onClick={() => setCreating(true)}><Plus className="size-4" /> Nueva lista</Button>
        </div>
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {lists.map((l) => (
            <ListCard key={l.id} l={l} busy={busy} onPlay={() => playNow(l)} onStop={() => playNow(null)} onSave={(p, ok) => save(l.id, p, ok)} onRemove={() => remove(l)} />
          ))}
        </div>
      )}

      <NewList open={creating} onClose={() => setCreating(false)} sort={lists.length}
        onCreated={(l) => { setCreating(false); setLists((ls) => [...(ls ?? []), l]); }} />
    </>
  );
}

function ListCard({ l, busy, onPlay, onStop, onSave, onRemove }: {
  l: Playlist; busy: string | null; onPlay: () => void; onStop: () => void;
  onSave: (p: Partial<Playlist>, ok?: string) => Promise<boolean>; onRemove: () => void;
}) {
  const { sb, toast } = useAdmin();
  const [name, setName] = useState(l.name);
  const [url, setUrl] = useState(l.url ?? "");
  const [uploading, setUploading] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const info = l.kind === "link" ? parseMusicLink(url) : null;

  const upload = async (files: FileList) => {
    const list = [...files].filter((f) => f.type.startsWith("audio/") || /\.(mp3|m4a|aac|ogg|wav)$/i.test(f.name));
    if (!list.length) return toast("Elija archivos de audio (MP3, M4A, OGG o WAV).", "error");
    const added: Track[] = [];
    for (const [k, f] of list.entries()) {
      if (f.size > MAX_MB * 1024 * 1024) { toast(`“${f.name}” pesa más de ${MAX_MB} MB y no se subió.`, "error"); continue; }
      setUploading(`Subiendo canción ${k + 1} de ${list.length}…`);
      const ext = (f.name.split(".").pop() ?? "mp3").toLowerCase();
      const path = `music/${l.id}/${slugify(titleFromFile(f.name)).slice(0, 40) || "cancion"}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
      const type = f.type || (ext === "mp3" ? "audio/mpeg" : `audio/${ext}`);
      const { error } = await sb.storage.from("media").upload(path, f, { contentType: type, cacheControl: "31536000" });
      if (error) { toast(`No se pudo subir “${f.name}”: ${error.message}`, "error"); continue; }
      added.push({ title: titleFromFile(f.name), path });
    }
    setUploading(null);
    if (added.length) await onSave({ tracks: [...l.tracks, ...added] }, added.length === 1 ? "Canción agregada" : `${added.length} canciones agregadas`);
  };

  const move = (i: number, d: -1 | 1) => {
    const t = [...l.tracks]; const j = i + d;
    if (j < 0 || j >= t.length) return;
    [t[i], t[j]] = [t[j], t[i]];
    onSave({ tracks: t });
  };
  const removeTrack = async (i: number) => {
    const t = l.tracks[i];
    if (!confirm(`¿Quitar “${t.title}” de la lista?`)) return;
    if (l.active && l.tracks.length === 1) return toast("Es la única canción de la lista que suena. Agregue otra o apague la música primero.", "error");
    if (await onSave({ tracks: l.tracks.filter((_, k) => k !== i) }, "Canción quitada")) await sb.storage.from("media").remove([t.path]);
  };
  const renameTrack = (i: number, title: string) => {
    const v = title.trim().slice(0, 80);
    if (!v || v === l.tracks[i].title) return;
    onSave({ tracks: l.tracks.map((t, k) => (k === i ? { ...t, title: v } : t)) }, "Nombre guardado");
  };

  return (
    <section className={`rounded-2xl border bg-white p-5 shadow-sm ${l.active ? "border-emerald-400 ring-2 ring-emerald-400/40" : "border-slate-200"}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <input
            className="w-full rounded-lg border border-transparent px-1 py-0.5 text-lg font-bold hover:border-slate-200 focus:border-slate-300 focus:outline-none"
            value={name} maxLength={60} aria-label="Nombre de la lista"
            onChange={(e) => setName(e.target.value)}
            onBlur={() => { const v = name.trim(); if (v && v !== l.name) onSave({ name: v }, "Nombre guardado"); else setName(l.name); }}
          />
          <div className="mt-1 flex flex-wrap items-center gap-2 px-1">
            {l.active && <Badge tone="green">Sonando en la página</Badge>}
            <Badge tone="slate">{l.kind === "link" ? (info?.label ?? "Enlace") : `${l.tracks.length} ${l.tracks.length === 1 ? "canción" : "canciones"}`}</Badge>
          </div>
        </div>
        <button type="button" onClick={onRemove} className="rounded-lg p-2 text-red-500 hover:bg-red-50" aria-label={`Eliminar la lista ${l.name}`}><Trash2 className="size-5" /></button>
      </div>

      {/* Botón principal: un clic */}
      <div className="mt-4">
        {l.active ? (
          <Button variant="secondary" onClick={onStop} disabled={!!busy} className="w-full"><Pause className="size-4" /> Apagar esta lista</Button>
        ) : (
          <Button onClick={onPlay} disabled={!!busy} loading={busy === l.id} className="w-full !bg-emerald-600 hover:!bg-emerald-700"><Play className="size-4" /> Poner esta lista en la página</Button>
        )}
      </div>

      {l.kind === "link" ? (
        <div className="mt-4 space-y-3">
          <Field label="Enlace de Spotify o YouTube" hint="En Spotify: tres puntos de la lista → Compartir → Copiar enlace. Péguelo aquí.">
            <input className={inputCls} value={url} placeholder="https://open.spotify.com/playlist/…" inputMode="url"
              onChange={(e) => setUrl(e.target.value)}
              onBlur={() => { const v = url.trim(); if (v === (l.url ?? "")) return; if (v && !parseMusicLink(v)) return toast("Ese enlace no es de Spotify ni de YouTube.", "error"); onSave({ url: v || null }, "Enlace guardado"); }} />
          </Field>
          {url && !info && <p className="text-sm font-medium text-red-600">No reconocemos este enlace. Copie el enlace de una lista de Spotify o de YouTube.</p>}
          {info && (
            <iframe title={`Vista previa: ${l.name}`} src={info.embed} className="block w-full rounded-xl border-0 bg-slate-100" style={{ height: info.provider === "spotify" ? 152 : info.height }}
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" />
          )}
        </div>
      ) : (
        <div className="mt-4">
          {l.tracks.length > 0 && (
            <ol className="divide-y divide-slate-100 rounded-xl border border-slate-200">
              {l.tracks.map((t, i) => (
                <TrackRow key={t.path} t={t} i={i} n={l.tracks.length} onMove={(d) => move(i, d)} onRemove={() => removeTrack(i)} onRename={(v) => renameTrack(i, v)} />
              ))}
            </ol>
          )}
          {uploading ? (
            <div className="mt-3 flex items-center gap-3 rounded-xl bg-brand-50 p-3 text-sm font-medium text-brand-700"><LoaderCircle className="size-5 animate-spin" /> {uploading} <span className="font-normal opacity-70">No cierre esta página.</span></div>
          ) : (
            <Button variant="secondary" className="mt-3" onClick={() => fileRef.current?.click()}><Upload className="size-4" /> Subir canciones (MP3)</Button>
          )}
          <input ref={fileRef} type="file" accept="audio/*,.mp3,.m4a,.ogg,.wav" multiple hidden onChange={(e) => { if (e.target.files?.length) upload(e.target.files); e.target.value = ""; }} />
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Toggle checked={l.autoplay} onChange={(v) => onSave({ autoplay: v }, v ? "Sonará con el primer toque" : "Sonará solo con el botón ▶")}
              label="Sonar con el primer toque" description="Empieza cuando el visitante toca la página. Si no, solo con el botón ▶." />
            <Toggle checked={l.shuffle} onChange={(v) => onSave({ shuffle: v }, v ? "Orden aleatorio" : "En orden")}
              label="Orden aleatorio" description="Cada visitante escucha las canciones en distinto orden." />
          </div>
        </div>
      )}
    </section>
  );
}

function TrackRow({ t, i, n, onMove, onRemove, onRename }: { t: Track; i: number; n: number; onMove: (d: -1 | 1) => void; onRemove: () => void; onRename: (v: string) => void }) {
  const [title, setTitle] = useState(t.title);
  const [playing, setPlaying] = useState(false);
  const ref = useRef<HTMLAudioElement>(null);
  return (
    <li className="flex items-center gap-2 px-3 py-2">
      <button type="button" onClick={() => { const a = ref.current!; if (a.paused) { a.play(); } else a.pause(); }} className="grid size-8 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200" aria-label={playing ? "Pausar" : `Escuchar ${t.title}`}>
        {playing ? <Pause className="size-4" /> : <Play className="ml-0.5 size-4" />}
      </button>
      <audio ref={ref} src={mediaUrl(t.path)} preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
      <span className="w-5 shrink-0 text-right text-xs text-slate-400">{i + 1}</span>
      <input className="min-w-0 flex-1 rounded-md border border-transparent px-1.5 py-1 text-sm hover:border-slate-200 focus:border-slate-300 focus:outline-none" value={title} maxLength={80}
        aria-label={`Nombre de la canción ${i + 1}`} onChange={(e) => setTitle(e.target.value)} onBlur={() => onRename(title)} />
      <button type="button" disabled={i === 0} onClick={() => onMove(-1)} className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30" aria-label={`Subir canción ${i + 1}`}><ArrowUp className="size-4" /></button>
      <button type="button" disabled={i === n - 1} onClick={() => onMove(1)} className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30" aria-label={`Bajar canción ${i + 1}`}><ArrowDown className="size-4" /></button>
      <button type="button" onClick={onRemove} className="rounded-md p-1.5 text-red-500 hover:bg-red-50" aria-label={`Quitar canción ${i + 1}`}><Trash2 className="size-4" /></button>
    </li>
  );
}

function NewList({ open, onClose, sort, onCreated }: { open: boolean; onClose: () => void; sort: number; onCreated: (l: Playlist) => void }) {
  const { sb, toast } = useAdmin();
  const [name, setName] = useState("");
  const [kind, setKind] = useState<"link" | "files">("link");
  const [url, setUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const info = parseMusicLink(url);

  const create = async () => {
    const n = name.trim();
    if (!n) return toast("Escriba el nombre de la lista.", "error");
    if (kind === "link" && url.trim() && !info) return toast("Ese enlace no es de Spotify ni de YouTube.", "error");
    setSaving(true);
    const { data, error } = await sb.from("music_playlists").insert({ name: n, kind, url: kind === "link" ? url.trim() || null : null, sort }).select("*").single();
    setSaving(false);
    if (error) return toast(error.message, "error");
    toast(kind === "link" ? "Lista creada" : "Lista creada. Ahora suba las canciones.");
    setName(""); setUrl(""); setKind("link");
    onCreated(data as Playlist);
  };

  const opt = (k: "link" | "files", Icon: typeof Link2, title: string, desc: string) => (
    <button type="button" onClick={() => setKind(k)} aria-pressed={kind === k}
      className={`flex flex-1 gap-3 rounded-xl border-2 p-3 text-left transition ${kind === k ? "border-brand-600 bg-brand-50" : "border-slate-200 hover:border-slate-300"}`}>
      <Icon className="mt-0.5 size-5 shrink-0 text-brand-600" />
      <span><span className="block text-sm font-semibold">{title}</span><span className="block text-xs text-slate-500">{desc}</span></span>
    </button>
  );

  return (
    <Modal open={open} onClose={onClose} title="Nueva lista de música"
      footer={<><Button variant="ghost" onClick={onClose}>Cancelar</Button><Button onClick={create} loading={saving}>Crear lista</Button></>}>
      <div className="space-y-4">
        <Field label="Nombre">
          <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Por ejemplo: Navidad" autoFocus />
        </Field>
        <div className="-mt-2 flex flex-wrap gap-1.5">
          {IDEAS.map((i) => <button key={i} type="button" onClick={() => setName(i)} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-200">{i}</button>)}
        </div>
        <div>
          <p className="mb-1.5 text-sm font-medium text-slate-700">¿De dónde salen las canciones?</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            {opt("link", Link2, "Spotify o YouTube (recomendado)", "Pegue el enlace de una lista. Sin problemas de derechos.")}
            {opt("files", Music2, "Mis canciones (MP3)", "Música propia, con licencia o libre de derechos.")}
          </div>
        </div>
        {kind === "link" && (
          <Field label="Enlace (puede pegarlo después)" hint={info ? `✓ ${info.label}` : "En Spotify: tres puntos de la lista → Compartir → Copiar enlace."}>
            <input className={inputCls} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://open.spotify.com/playlist/…" inputMode="url" />
          </Field>
        )}
      </div>
    </Modal>
  );
}

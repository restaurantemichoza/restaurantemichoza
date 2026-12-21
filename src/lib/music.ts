/** Utilidades de la música de la página (listas de Spotify, YouTube o canciones propias). */

export type LinkInfo = { provider: "spotify" | "youtube"; embed: string; label: string; height: number };

/**
 * Convierte el enlace que el dueño copia de Spotify o YouTube en el reproductor oficial.
 * Acepta listas, álbumes, canciones y videos. Devuelve null si el enlace no se reconoce.
 */
export function parseMusicLink(raw: string | null | undefined): LinkInfo | null {
  const u = (raw ?? "").trim();
  if (!u) return null;
  // Spotify: https://open.spotify.com/(intl-es/)playlist/ID?si=…  o  spotify:playlist:ID
  const sp = u.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(?:embed\/)?(playlist|album|track|artist|show|episode)\/([A-Za-z0-9]{10,40})/) ?? u.match(/^spotify:(playlist|album|track|artist|show|episode):([A-Za-z0-9]{10,40})$/);
  if (sp) {
    const label = { playlist: "Lista de Spotify", album: "Álbum de Spotify", track: "Canción de Spotify", artist: "Artista de Spotify", show: "Podcast de Spotify", episode: "Episodio de Spotify" }[sp[1]] ?? "Spotify";
    return { provider: "spotify", embed: `https://open.spotify.com/embed/${sp[1]}/${sp[2]}?utm_source=generator&theme=0`, label, height: sp[1] === "track" || sp[1] === "episode" ? 152 : 352 };
  }
  // YouTube / YouTube Music: list=ID (lista) o v=ID / youtu.be/ID (un video)
  if (/youtube\.com|youtu\.be/.test(u)) {
    const list = u.match(/[?&]list=([\w-]{10,64})/);
    if (list) return { provider: "youtube", embed: `https://www.youtube-nocookie.com/embed/videoseries?list=${list[1]}&rel=0`, label: "Lista de YouTube", height: 220 };
    const v = u.match(/(?:[?&]v=|youtu\.be\/|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);
    if (v) return { provider: "youtube", embed: `https://www.youtube-nocookie.com/embed/${v[1]}?rel=0`, label: "Video de YouTube", height: 220 };
  }
  return null;
}

/** Título legible a partir del nombre del archivo: "01 - Mi_cancion.mp3" → "Mi cancion" */
export function titleFromFile(name: string): string {
  return name.replace(/\.[^.]+$/, "").replace(/^\s*\d{1,3}\s*[-._)]\s*/, "").replace(/[_]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80) || "Canción";
}

/** Marca de la sesión: si el visitante pausó la música, no se vuelve a encender sola */
export const MUSIC_OFF_KEY = "mz_music_off";

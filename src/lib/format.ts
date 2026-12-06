const STORAGE = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/`;

/** Prefijo de la carpeta del sitio en GitHub Pages (p. ej. "/michoza-web"); vacío con dominio propio. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Ruta a un archivo de /public respetando la carpeta del sitio. */
export const asset = (p: string) => `${BASE_PATH}${p}`;

/** Convierte una ruta del bucket "media" (o una URL absoluta / ruta local) en URL usable. */
export function mediaUrl(path?: string | null): string {
  if (!path) return asset("/brand/logo.webp");
  if (/^https?:\/\//.test(path)) return path;
  if (path.startsWith("/")) return asset(path);
  return STORAGE + path;
}

const nf = new Intl.NumberFormat("es-NI", { minimumFractionDigits: 0, maximumFractionDigits: 2 });

export function formatPrice(price: number | null, label?: string | null): string | null {
  if (price === null || price === undefined) return label ?? null;
  return `C$ ${nf.format(Number(price))}`;
}

export function telHref(phone?: string | null) {
  if (!phone) return "#";
  const digits = phone.replace(/\D/g, "");
  return `tel:${digits.length === 8 ? "+505" + digits : "+" + digits}`;
}

export function waHref(whatsapp?: string | null, text?: string) {
  const digits = (whatsapp ?? "").replace(/\D/g, "");
  const num = digits.length === 8 ? "505" + digits : digits;
  return `https://wa.me/${num}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export function formatWhatsapp(whatsapp?: string | null) {
  const d = (whatsapp ?? "").replace(/\D/g, "").replace(/^505/, "");
  return d.length === 8 ? `${d.slice(0, 4)}-${d.slice(4)}` : d;
}

const TZ = "America/Managua";

export function formatEventDate(iso: string) {
  const d = new Date(iso);
  return {
    day: new Intl.DateTimeFormat("es-NI", { day: "2-digit", timeZone: TZ }).format(d),
    month: new Intl.DateTimeFormat("es-NI", { month: "short", timeZone: TZ }).format(d).replace(".", ""),
    full: new Intl.DateTimeFormat("es-NI", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: TZ }).format(d),
    time: new Intl.DateTimeFormat("es-NI", { hour: "numeric", minute: "2-digit", timeZone: TZ }).format(d),
  };
}

export function formatDate(date: string | null) {
  if (!date) return "";
  const [y, m, d] = date.slice(0, 10).split("-").map(Number);
  return new Intl.DateTimeFormat("es-NI", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(Date.UTC(y, m - 1, d));
}

export function slugify(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export type HoursRow = { label: string; value: string };

export type Settings = {
  id: number;
  name: string;
  slogan: string | null;
  tagline: string | null;
  phone: string | null;
  phone_secondary: string | null;
  whatsapp: string | null;
  email: string | null;
  address: string | null;
  address_note: string | null;
  maps_url: string | null;
  maps_embed_url: string | null;
  facebook_url: string | null;
  instagram_url: string | null;
  tiktok_url: string | null;
  hours_summary: string | null;
  hours: HoursRow[];
  hero_title: string | null;
  hero_subtitle: string | null;
  hero_images: string[];
  about_title: string | null;
  about_text: string | null;
  about_image: string | null;
  founded_year: number | null;
  payment_note: string | null;
  announcement: string | null;
  announcement_active: boolean;
  /** Apariencia: estilo de la página, animación del logotipo y decoración animada */
  theme: string;
  intro_style: string;
  theme_decor: boolean;
  layout: string;
  seo_title: string | null;
  seo_description: string | null;
  og_image: string | null;
};

export type MenuItem = {
  id: string;
  category_id: string;
  name: string;
  description: string | null;
  price: number | null;
  price_label: string | null;
  image: string | null;
  is_featured: boolean;
  is_available: boolean;
  sort: number;
  /** Opciones para pedir (término, salsa…) */
  options?: { name: string; required?: boolean; max?: number; choices: { name: string; price?: number }[] }[];
};

export type MenuCategory = {
  id: string;
  menu_id: string;
  name: string;
  note: string | null;
  sort: number;
  active: boolean;
  /** Pantalla que recibe los pedidos de esta categoría */
  station?: "cocina" | "bar";
  menu_items: MenuItem[];
};

export type Menu = {
  id: string;
  slug: string;
  name: string;
  subtitle: string | null;
  description: string | null;
  info: string | null;
  cover_image: string | null;
  sort: number;
  active: boolean;
};

/** Carta del código QR: páginas del menú impreso, como libro */
export type Carta = {
  slug: string;
  title: string;
  pages: string[];
  pdf: string | null;
  menu_slug: string | null;
  sort: number;
  active: boolean;
  updated_at?: string;
};

export type MenuWithCategories = Menu & { menu_categories: MenuCategory[] };

export type Promotion = {
  id: string;
  title: string;
  description: string | null;
  image: string | null;
  badge: string | null;
  starts_on: string | null;
  ends_on: string | null;
  cta_label: string | null;
  cta_url: string | null;
  active: boolean;
  sort: number;
};

export type EventRow = {
  id: string;
  title: string;
  description: string | null;
  image: string | null;
  starts_at: string;
  ends_at: string | null;
  location: string | null;
  active: boolean;
  upcoming?: boolean;
};

export type Space = {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  icon: string | null;
  sort: number;
  active: boolean;
};

export type GalleryImage = {
  id: string;
  image: string;
  caption: string | null;
  category: "platos" | "ambiente" | "eventos";
  sort: number;
  active: boolean;
};

export type Message = {
  id: string;
  kind: "contacto" | "reserva" | "evento";
  name: string;
  phone: string | null;
  email: string | null;
  event_date: string | null;
  guests: number | null;
  message: string | null;
  status: "nuevo" | "leido" | "respondido" | "archivado";
  created_at: string;
};

/** Canción subida como archivo a una lista de reproducción */
export type Track = { title: string; path: string };

/** Lista de reproducción de la página: enlace (Spotify/YouTube) o canciones propias */
export type Playlist = {
  id: string;
  name: string;
  kind: "link" | "files";
  url: string | null;
  tracks: Track[];
  active: boolean;
  autoplay: boolean;
  shuffle: boolean;
  sort: number;
  updated_at?: string;
};

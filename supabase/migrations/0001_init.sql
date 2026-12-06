-- =========================================================
-- Restaurante Mi Choza — esquema inicial
-- =========================================================

-- ---------- Administradores ----------
create table public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  full_name  text,
  role       text not null default 'admin' check (role in ('owner','admin','editor')),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.admins a where a.user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- Utilidad updated_at ----------
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end; $$;

-- ---------- Configuración del sitio (una sola fila) ----------
create table public.site_settings (
  id                  int primary key default 1 check (id = 1),
  name                text not null default 'Restaurante Mi Choza',
  slogan              text,
  tagline             text,
  phone               text,
  phone_secondary     text,
  whatsapp            text,
  email               text,
  address             text,
  address_note        text,
  maps_url            text,
  maps_embed_url      text,
  facebook_url        text,
  instagram_url       text,
  tiktok_url          text,
  hours_summary       text,
  hours               jsonb not null default '[]'::jsonb,
  hero_title          text,
  hero_subtitle       text,
  hero_images         text[] not null default '{}',
  about_title         text,
  about_text          text,
  about_image         text,
  founded_year        int,
  payment_note        text,
  announcement        text,
  announcement_active boolean not null default false,
  seo_title           text,
  seo_description     text,
  og_image            text,
  updated_at          timestamptz not null default now()
);
create trigger site_settings_touch before update on public.site_settings
  for each row execute function public.touch_updated_at();

-- ---------- Menús ----------
create table public.menus (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name        text not null,
  subtitle    text,
  description text,
  info        text,
  cover_image text,
  sort        int not null default 0,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

create table public.menu_categories (
  id         uuid primary key default gen_random_uuid(),
  menu_id    uuid not null references public.menus(id) on delete cascade,
  name       text not null,
  note       text,
  sort       int not null default 0,
  active     boolean not null default true,
  created_at timestamptz not null default now()
);
create index on public.menu_categories(menu_id, sort);

create table public.menu_items (
  id           uuid primary key default gen_random_uuid(),
  category_id  uuid not null references public.menu_categories(id) on delete cascade,
  name         text not null,
  description  text,
  price        numeric(10,2) check (price is null or price >= 0),
  price_label  text,
  image        text,
  is_featured  boolean not null default false,
  is_available boolean not null default true,
  sort         int not null default 0,
  created_at   timestamptz not null default now()
);
create index on public.menu_items(category_id, sort);

-- ---------- Promociones ----------
create table public.promotions (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text,
  image       text,
  badge       text,
  starts_on   date,
  ends_on     date,
  cta_label   text,
  cta_url     text,
  active      boolean not null default true,
  sort        int not null default 0,
  created_at  timestamptz not null default now(),
  check (ends_on is null or starts_on is null or ends_on >= starts_on)
);

-- ---------- Eventos ----------
create table public.events (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text,
  image       text,
  starts_at   timestamptz not null,
  ends_at     timestamptz,
  location    text,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);
create index on public.events(starts_at);

-- ---------- Áreas / espacios ----------
create table public.spaces (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  description text,
  image       text,
  icon        text,
  sort        int not null default 0,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ---------- Galería ----------
create table public.gallery_images (
  id         uuid primary key default gen_random_uuid(),
  image      text not null,
  caption    text,
  category   text not null default 'platos' check (category in ('platos','ambiente','eventos')),
  sort       int not null default 0,
  active     boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- Mensajes / reservas / cotizaciones ----------
create table public.messages (
  id         uuid primary key default gen_random_uuid(),
  kind       text not null default 'contacto' check (kind in ('contacto','reserva','evento')),
  name       text not null check (char_length(name) between 2 and 120),
  phone      text check (phone is null or char_length(phone) <= 40),
  email      text check (email is null or char_length(email) <= 160),
  event_date date,
  guests     int check (guests is null or guests between 1 and 2000),
  message    text check (message is null or char_length(message) <= 3000),
  status     text not null default 'nuevo' check (status in ('nuevo','leido','respondido','archivado')),
  created_at timestamptz not null default now()
);
create index on public.messages(created_at desc);

-- ---------- Vistas públicas ----------
create view public.active_promotions with (security_invoker = true) as
  select * from public.promotions p
  where p.active
    and (p.starts_on is null or p.starts_on <= (now() at time zone 'America/Managua')::date)
    and (p.ends_on   is null or p.ends_on   >= (now() at time zone 'America/Managua')::date);

-- ---------- RLS ----------
alter table public.admins          enable row level security;
alter table public.site_settings   enable row level security;
alter table public.menus           enable row level security;
alter table public.menu_categories enable row level security;
alter table public.menu_items      enable row level security;
alter table public.promotions      enable row level security;
alter table public.events          enable row level security;
alter table public.spaces          enable row level security;
alter table public.gallery_images  enable row level security;
alter table public.messages        enable row level security;

-- admins
create policy "admins: ver propio o si es admin" on public.admins
  for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "admins: gestionar" on public.admins
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- configuración
create policy "settings: lectura pública" on public.site_settings for select to anon, authenticated using (true);
create policy "settings: admin edita" on public.site_settings for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- contenido público (lectura de lo activo, admin todo)
do $$
declare t text;
begin
  foreach t in array array['menus','menu_categories','menu_items','promotions','events','spaces','gallery_images'] loop
    execute format('create policy "%1$s: lectura pública" on public.%1$I for select to anon, authenticated using (%2$s or (select public.is_admin()))',
      t, case when t = 'menu_items' then 'true' else 'active' end);
    execute format('create policy "%1$s: admin inserta" on public.%1$I for insert to authenticated with check ((select public.is_admin()))', t);
    execute format('create policy "%1$s: admin edita" on public.%1$I for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t);
    execute format('create policy "%1$s: admin elimina" on public.%1$I for delete to authenticated using ((select public.is_admin()))', t);
  end loop;
end $$;

-- mensajes: cualquiera puede enviar, solo admin lee/gestiona
create policy "messages: público envía" on public.messages for insert to anon, authenticated
  with check (status = 'nuevo');
create policy "messages: admin lee" on public.messages for select to authenticated using ((select public.is_admin()));
create policy "messages: admin edita" on public.messages for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "messages: admin elimina" on public.messages for delete to authenticated using ((select public.is_admin()));

-- ---------- Storage: bucket público de imágenes ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 10485760, array['image/jpeg','image/png','image/webp','image/gif','image/avif'])
on conflict (id) do nothing;

create policy "media: admin lista" on storage.objects for select to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
create policy "media: admin sube" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));
create policy "media: admin edita" on storage.objects for update to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
create policy "media: admin elimina" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));

insert into public.site_settings (id) values (1) on conflict do nothing;

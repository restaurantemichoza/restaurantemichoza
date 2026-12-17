-- Cartas del código QR: el menú "como libro" que se abre al escanear el QR de la mesa,
-- igual que en el sitio anterior. Cada carta son imágenes de sus páginas (convertidas
-- desde un PDF o fotos) y, si se quiere, el PDF original para descargar.

create table if not exists public.menu_cartas (
  slug text primary key check (slug ~ '^[a-z0-9-]{2,40}$'),
  title text not null check (char_length(title) between 1 and 80),
  pages text[] not null default '{}',
  pdf text,
  menu_slug text,            -- menú digital relacionado (botón "Menú con fotos")
  sort int not null default 0,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.menu_cartas enable row level security;

create policy "menu_cartas: lectura pública" on public.menu_cartas for select to anon, authenticated
  using (active or (select public.is_admin()));
create policy "menu_cartas: admin inserta" on public.menu_cartas for insert to authenticated with check ((select public.is_admin()));
create policy "menu_cartas: admin edita" on public.menu_cartas for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "menu_cartas: admin elimina" on public.menu_cartas for delete to authenticated using ((select public.is_admin()));

grant select on public.menu_cartas to anon, authenticated;
grant insert, update, delete on public.menu_cartas to authenticated;

drop trigger if exists menu_cartas_touch on public.menu_cartas;
create trigger menu_cartas_touch before update on public.menu_cartas
  for each row execute function public.touch_updated_at();

-- Cartas iniciales: las mismas del sitio anterior (imágenes incluidas en la página)
insert into public.menu_cartas (slug, title, pages, pdf, menu_slug, sort) values
  ('mi-choza', 'Restaurante Mi Choza',
    array['/cartas/mi-choza/01.webp','/cartas/mi-choza/02.webp','/cartas/mi-choza/03.webp','/cartas/mi-choza/04.webp','/cartas/mi-choza/05.webp',
          '/cartas/mi-choza/06.webp','/cartas/mi-choza/07.webp','/cartas/mi-choza/08.webp','/cartas/mi-choza/09.webp','/cartas/mi-choza/10.webp'],
    '/cartas/mi-choza/menu-mi-choza.pdf', 'mi-choza', 0),
  ('sports-bar', 'Sports Bar Mi Choza',
    array['/cartas/sports-bar/01.webp','/cartas/sports-bar/02.webp'], '/cartas/sports-bar/menu-sports-bar.pdf', 'sports-bar', 1),
  ('ta-rico', 'Ta'' Rico',
    array['/cartas/ta-rico/01.webp','/cartas/ta-rico/02.webp'], null, 'ta-rico', 2),
  ('runway', 'Runway Club Mi Choza',
    array['/cartas/runway/01.webp','/cartas/runway/02.webp','/cartas/runway/03.webp','/cartas/runway/04.webp','/cartas/runway/05.webp','/cartas/runway/06.webp'],
    '/cartas/runway/menu-runway.pdf', null, 3)
on conflict (slug) do nothing;

-- Permitir subir el PDF original de la carta
update storage.buckets
  set allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif','image/avif','application/pdf'],
      file_size_limit = 20971520
  where id = 'media';

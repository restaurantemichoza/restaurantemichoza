-- Música de la página: varias listas de reproducción (por temporada u ocasión) y
-- una sola "sonando" a la vez, que el dueño elige con un clic desde el panel.
-- Cada lista es un enlace (Spotify o YouTube: los derechos los cubre su reproductor
-- oficial) o canciones propias subidas como archivo.

create table if not exists public.music_playlists (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  kind text not null check (kind in ('link', 'files')),
  url text check (url is null or char_length(url) <= 500),
  tracks jsonb not null default '[]'::jsonb check (jsonb_typeof(tracks) = 'array'),
  active boolean not null default false,
  autoplay boolean not null default true,  -- solo archivos: empieza con el primer toque del visitante
  shuffle boolean not null default false,
  sort int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Solo una lista puede estar sonando
create unique index if not exists music_playlists_one_active on public.music_playlists ((true)) where active;

alter table public.music_playlists enable row level security;

create policy "music: lectura pública de la lista activa" on public.music_playlists for select to anon, authenticated
  using (active or (select public.is_admin()));
create policy "music: admin inserta" on public.music_playlists for insert to authenticated with check ((select public.is_admin()));
create policy "music: admin edita" on public.music_playlists for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "music: admin elimina" on public.music_playlists for delete to authenticated using ((select public.is_admin()));

grant select on public.music_playlists to anon, authenticated;
grant insert, update, delete on public.music_playlists to authenticated;

drop trigger if exists music_playlists_touch on public.music_playlists;
create trigger music_playlists_touch before update on public.music_playlists
  for each row execute function public.touch_updated_at();

-- Poner una lista con un clic (o ninguna, con null): apaga la anterior y enciende la elegida
create or replace function public.play_playlist(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Sin permiso'; end if;
  update public.music_playlists set active = false where active and id is distinct from p_id;
  if p_id is not null then
    update public.music_playlists set active = true where id = p_id;
    if not found then raise exception 'La lista no existe'; end if;
  end if;
end $$;
revoke all on function public.play_playlist(uuid) from public, anon;
grant execute on function public.play_playlist(uuid) to authenticated;

-- Permitir subir canciones (MP3, M4A, OGG, WAV) a la biblioteca
update storage.buckets
  set allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif','image/avif','application/pdf',
                                 'audio/mpeg','audio/mp3','audio/mp4','audio/x-m4a','audio/aac','audio/ogg','audio/wav','audio/x-wav','audio/webm'],
      file_size_limit = 20971520
  where id = 'media';

-- Acceso con PIN en equipos autorizados y módulos por persona.
--
-- * Cada persona del personal puede tener un PIN de 4 dígitos (único).
-- * El PIN solo funciona en equipos activados por el dueño o un administrador
--   (tabletas de cocina, celulares de meseros, la computadora de caja).
-- * modules: qué pantallas operativas ve cada persona (comandas, cocina, bar, caja).
--   Si es null se usan las del rol.

alter table public.admins add column if not exists modules text[];
alter table public.admins add column if not exists has_pin boolean not null default false;
alter table public.admins drop constraint if exists admins_modules_check;
alter table public.admins add constraint admins_modules_check
  check (modules is null or modules <@ array['comandas','cocina','bar','caja']::text[]);

-- PIN cifrado (bcrypt). Sin políticas: solo la función del servidor lo lee.
create table if not exists public.staff_pins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  pin_hash text not null,
  updated_at timestamptz not null default now()
);
alter table public.staff_pins enable row level security;
revoke all on public.staff_pins from anon, authenticated;

-- Equipos autorizados para entrar con PIN
create table if not exists public.pos_devices (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Equipo',
  secret_hash text not null,
  active boolean not null default true,
  failed int not null default 0,
  locked_until timestamptz,
  last_used_at timestamptz,
  last_user uuid references auth.users(id) on delete set null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.pos_devices enable row level security;
revoke all on public.pos_devices from anon, authenticated;
grant select (id, name, active, last_used_at, last_user, created_at) on public.pos_devices to authenticated;
grant update (name, active) on public.pos_devices to authenticated;
grant delete on public.pos_devices to authenticated;
create policy "equipos: gerencia lee" on public.pos_devices for select to authenticated using ((select public.is_manager()));
create policy "equipos: gerencia edita" on public.pos_devices for update to authenticated
  using ((select public.is_manager())) with check ((select public.is_manager()));
create policy "equipos: gerencia elimina" on public.pos_devices for delete to authenticated using ((select public.is_manager()));

-- Datos de la persona conectada
create or replace function public.my_staff()
returns table (role text, modules text[], full_name text)
language sql stable security definer set search_path = '' as $$
  select a.role, a.modules, a.full_name from public.admins a
  where a.user_id = (select auth.uid()) and a.active;
$$;
revoke all on function public.my_staff() from public;
grant execute on function public.my_staff() to authenticated;

-- Uso exclusivo de la función del servidor (service_role)
create or replace function public.pin_find(p_pin text)
returns uuid
language sql stable security definer set search_path = '' as $$
  select s.user_id from public.staff_pins s
  join public.admins a on a.user_id = s.user_id and a.active
  where s.pin_hash = extensions.crypt(p_pin, s.pin_hash)
  limit 1;
$$;

create or replace function public.pin_set(p_user uuid, p_pin text)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_pin !~ '^[0-9]{4}$' then raise exception 'PIN_FORMATO'; end if;
  if exists (select 1 from public.staff_pins s where s.user_id <> p_user and s.pin_hash = extensions.crypt(p_pin, s.pin_hash)) then
    raise exception 'PIN_DUPLICADO';
  end if;
  insert into public.staff_pins (user_id, pin_hash) values (p_user, extensions.crypt(p_pin, extensions.gen_salt('bf', 8)))
  on conflict (user_id) do update set pin_hash = excluded.pin_hash, updated_at = now();
  update public.admins set has_pin = true where user_id = p_user;
end $$;

create or replace function public.pin_clear(p_user uuid)
returns void
language sql security definer set search_path = '' as $$
  delete from public.staff_pins where user_id = p_user;
  update public.admins set has_pin = false where user_id = p_user;
$$;

revoke all on function public.pin_find(text), public.pin_set(uuid, text), public.pin_clear(uuid) from public, anon, authenticated;
grant execute on function public.pin_find(text), public.pin_set(uuid, text), public.pin_clear(uuid) to service_role;

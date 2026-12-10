-- =========================================================
-- Pedidos en mesa con código QR, comandas, cocina, bar y caja.
-- Solo agrega tablas, columnas y funciones: no borra datos existentes.
-- =========================================================

-- ---------- Roles del personal ----------
alter table public.admins drop constraint if exists admins_role_check;
alter table public.admins add constraint admins_role_check
  check (role in ('owner','admin','editor','mesero','cocina','bar','caja'));
alter table public.admins add column if not exists email text;
alter table public.admins add column if not exists active boolean not null default true;

-- Administradores de contenido (panel completo)
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins a
    where a.user_id = (select auth.uid()) and a.active and a.role in ('owner','admin','editor'));
$$;

-- Dueño y administradores: personal, ventas y configuración de pedidos
create or replace function public.is_manager()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins a
    where a.user_id = (select auth.uid()) and a.active and a.role in ('owner','admin'));
$$;

-- Cualquier persona del personal (incluye administradores)
create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins a where a.user_id = (select auth.uid()) and a.active);
$$;

create or replace function public.staff_role()
returns text language sql stable security definer set search_path = '' as $$
  select a.role from public.admins a where a.user_id = (select auth.uid()) and a.active;
$$;

revoke all on function public.is_manager(), public.is_staff(), public.staff_role() from public;
grant execute on function public.is_manager(), public.is_staff(), public.staff_role() to anon, authenticated;

-- Solo dueño y administradores gestionan al personal
drop policy if exists "admins: ver propio o si es admin" on public.admins;
drop policy if exists "admins: gestionar" on public.admins;
create policy "admins: ver" on public.admins for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_manager()));
create policy "admins: crear" on public.admins for insert to authenticated with check ((select public.is_manager()));
create policy "admins: editar" on public.admins for update to authenticated
  using ((select public.is_manager())) with check ((select public.is_manager()));
create policy "admins: eliminar" on public.admins for delete to authenticated
  using ((select public.is_manager()) and user_id <> (select auth.uid()));

-- ---------- Configuración de pedidos ----------
alter table public.site_settings
  add column if not exists ordering_enabled boolean not null default true,
  add column if not exists order_confirm text not null default 'primero',
  add column if not exists ordering_note text;
alter table public.site_settings drop constraint if exists site_settings_order_confirm;
alter table public.site_settings add constraint site_settings_order_confirm
  check (order_confirm in ('todos','primero','ninguno'));

-- Estación de cada categoría y opciones de cada plato
alter table public.menu_categories add column if not exists station text not null default 'cocina';
alter table public.menu_categories drop constraint if exists menu_categories_station;
alter table public.menu_categories add constraint menu_categories_station check (station in ('cocina','bar'));

-- options: [{ "name": "Término", "required": true, "max": 1,
--             "choices": [{ "name": "3/4", "price": 0 }] }]
alter table public.menu_items add column if not exists options jsonb not null default '[]'::jsonb;
alter table public.menu_items drop constraint if exists menu_items_options_array;
alter table public.menu_items add constraint menu_items_options_array check (jsonb_typeof(options) = 'array');

-- Las bebidas van al bar
update public.menu_categories set station = 'bar'
where station = 'cocina' and name ~* '(bebida|cerveza|coctel|cóctel|trago|licor|ron|whisky|vino|refresco|batido|jugo|caf[eé]|bar\M)';

-- ---------- Mesas ----------
create table if not exists public.dining_tables (
  id         uuid primary key default gen_random_uuid(),
  label      text not null check (char_length(label) between 1 and 30),
  area       text not null default 'Restaurante' check (char_length(area) between 1 and 60),
  menu_id    uuid references public.menus(id) on delete set null,
  token      text not null unique default encode(extensions.gen_random_bytes(9), 'hex'),
  seats      int check (seats is null or seats between 1 and 100),
  active     boolean not null default true,
  sort       int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- Cuentas (una visita de una mesa) ----------
create table if not exists public.table_sessions (
  id              uuid primary key default gen_random_uuid(),
  table_id        uuid not null references public.dining_tables(id) on delete cascade,
  status          text not null default 'abierta' check (status in ('abierta','cerrada')),
  bill_requested  boolean not null default false,
  payment_method  text check (payment_method is null or payment_method in ('efectivo','tarjeta','transferencia','mixto')),
  total           numeric(10,2),
  opened_at       timestamptz not null default now(),
  closed_at       timestamptz,
  closed_by       uuid references auth.users(id) on delete set null
);
create unique index if not exists table_sessions_one_open on public.table_sessions(table_id) where status = 'abierta';
create index if not exists table_sessions_closed_at on public.table_sessions(closed_at desc);

-- ---------- Pedidos ----------
create sequence if not exists public.order_number_seq;

create table if not exists public.orders (
  id            uuid primary key default gen_random_uuid(),
  number        bigint not null default nextval('public.order_number_seq'),
  session_id    uuid not null references public.table_sessions(id) on delete cascade,
  table_id      uuid not null references public.dining_tables(id) on delete cascade,
  status        text not null default 'enviado'
                check (status in ('enviado','confirmado','preparando','listo','entregado','rechazado','cancelado')),
  source        text not null default 'qr' check (source in ('qr','mesero')),
  customer_name text check (customer_name is null or char_length(customer_name) <= 60),
  note          text check (note is null or char_length(note) <= 500),
  reject_reason text check (reject_reason is null or char_length(reject_reason) <= 200),
  total         numeric(10,2) not null default 0,
  created_by    uuid references auth.users(id) on delete set null,
  created_at    timestamptz not null default now(),
  confirmed_at  timestamptz,
  ready_at      timestamptz,
  delivered_at  timestamptz,
  updated_at    timestamptz not null default now()
);
create index if not exists orders_session on public.orders(session_id);
create index if not exists orders_table_created on public.orders(table_id, created_at desc);
create index if not exists orders_status on public.orders(status) where status in ('enviado','confirmado','preparando','listo');
create index if not exists orders_created on public.orders(created_at desc);

create table if not exists public.order_items (
  id           uuid primary key default gen_random_uuid(),
  order_id     uuid not null references public.orders(id) on delete cascade,
  menu_item_id uuid references public.menu_items(id) on delete set null,
  name         text not null,
  qty          int not null check (qty between 1 and 50),
  unit_price   numeric(10,2) not null check (unit_price >= 0),
  options      jsonb not null default '[]'::jsonb,
  note         text check (note is null or char_length(note) <= 200),
  station      text not null default 'cocina' check (station in ('cocina','bar')),
  status       text not null default 'pendiente' check (status in ('pendiente','preparando','listo','entregado','cancelado')),
  created_at   timestamptz not null default now(),
  started_at   timestamptz,
  ready_at     timestamptz
);
create index if not exists order_items_order on public.order_items(order_id);
create index if not exists order_items_station_open on public.order_items(station, status) where status in ('pendiente','preparando');
create index if not exists order_items_menu_item on public.order_items(menu_item_id);

-- ---------- Llamadas al mesero y solicitudes de cuenta ----------
create table if not exists public.service_calls (
  id             uuid primary key default gen_random_uuid(),
  table_id       uuid not null references public.dining_tables(id) on delete cascade,
  session_id     uuid references public.table_sessions(id) on delete cascade,
  kind           text not null check (kind in ('mesero','cuenta')),
  payment_method text check (payment_method is null or payment_method in ('efectivo','tarjeta','transferencia','mixto')),
  status         text not null default 'pendiente' check (status in ('pendiente','atendida')),
  created_at     timestamptz not null default now(),
  attended_at    timestamptz
);
create index if not exists service_calls_pending on public.service_calls(status, created_at) where status = 'pendiente';
create index if not exists service_calls_table on public.service_calls(table_id);
create index if not exists service_calls_session on public.service_calls(session_id);
create index if not exists orders_table on public.orders(table_id);
create index if not exists table_sessions_table on public.table_sessions(table_id);
create index if not exists dining_tables_menu on public.dining_tables(menu_id);
create index if not exists orders_created_by on public.orders(created_by);
create index if not exists table_sessions_closed_by on public.table_sessions(closed_by);

-- ---------- Fechas automáticas y estado del pedido ----------
create or replace function public.orders_before_update()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  if new.status is distinct from old.status then
    if new.status = 'confirmado' and new.confirmed_at is null then new.confirmed_at = now(); end if;
    if new.status = 'listo' and new.ready_at is null then new.ready_at = now(); end if;
    if new.status = 'entregado' then
      new.delivered_at = coalesce(new.delivered_at, now());
      new.ready_at = coalesce(new.ready_at, now());
    end if;
  end if;
  return new;
end $$;
drop trigger if exists orders_before_update on public.orders;
create trigger orders_before_update before update on public.orders
  for each row execute function public.orders_before_update();

create or replace function public.order_items_before_update()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.status is distinct from old.status then
    if new.status = 'preparando' and new.started_at is null then new.started_at = now(); end if;
    if new.status in ('listo','entregado') and new.ready_at is null then new.ready_at = now(); end if;
  end if;
  return new;
end $$;
drop trigger if exists order_items_before_update on public.order_items;
create trigger order_items_before_update before update on public.order_items
  for each row execute function public.order_items_before_update();

-- Cuando cambian los platos, el pedido avanza solo: preparando → listo
create or replace function public.order_items_sync_order()
returns trigger language plpgsql security definer set search_path = '' as $$
declare o public.orders; n_open int; n_prep int; n_live int;
begin
  select * into o from public.orders where id = new.order_id;
  if o.status not in ('confirmado','preparando','listo') then return null; end if;
  select count(*) filter (where status in ('pendiente','preparando')),
         count(*) filter (where status = 'preparando'),
         count(*) filter (where status <> 'cancelado')
    into n_open, n_prep, n_live
    from public.order_items where order_id = new.order_id;
  if n_live = 0 then
    update public.orders set status = 'cancelado' where id = o.id;
  elsif n_open = 0 then
    if o.status <> 'listo' then update public.orders set status = 'listo' where id = o.id; end if;
  elsif n_prep > 0 or n_open < n_live then
    if o.status <> 'preparando' then update public.orders set status = 'preparando' where id = o.id; end if;
  end if;
  return null;
end $$;
drop trigger if exists order_items_sync_order on public.order_items;
create trigger order_items_sync_order after update of status on public.order_items
  for each row execute function public.order_items_sync_order();

-- Entregar o rechazar un pedido actualiza sus platos
create or replace function public.orders_sync_items()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'entregado' and old.status <> 'entregado' then
    update public.order_items set status = 'entregado' where order_id = new.id and status <> 'cancelado';
  elsif new.status in ('rechazado','cancelado') and old.status not in ('rechazado','cancelado') then
    update public.order_items set status = 'cancelado' where order_id = new.id and status <> 'cancelado';
  end if;
  -- total del pedido sin platos cancelados
  if new.status not in ('rechazado','cancelado') then
    update public.orders set total = coalesce((select sum(qty * unit_price) from public.order_items
      where order_id = new.id and status <> 'cancelado'), 0)
    where id = new.id and total is distinct from coalesce((select sum(qty * unit_price) from public.order_items
      where order_id = new.id and status <> 'cancelado'), 0);
  end if;
  return null;
end $$;
drop trigger if exists orders_sync_items on public.orders;
create trigger orders_sync_items after update of status on public.orders
  for each row execute function public.orders_sync_items();

-- ---------- Aviso en vivo para el celular del cliente ----------
-- Canal público por mesa ("mesa-<código>"): solo lo conoce quien tiene el QR.
create or replace function public.notify_table()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_table uuid; v_token text;
begin
  if tg_table_name = 'order_items' then
    select o.table_id into v_table from public.orders o where o.id = coalesce(new.order_id, old.order_id);
  else
    v_table := coalesce(new.table_id, old.table_id);
  end if;
  select token into v_token from public.dining_tables where id = v_table;
  if v_token is not null then
    begin
      perform realtime.send(jsonb_build_object('at', now()), 'cambio', 'mesa-' || v_token, false);
    exception when others then null; -- el aviso nunca debe impedir guardar
    end;
  end if;
  return null;
end $$;
drop trigger if exists orders_notify on public.orders;
create trigger orders_notify after insert or update on public.orders for each row execute function public.notify_table();
drop trigger if exists order_items_notify on public.order_items;
create trigger order_items_notify after update on public.order_items for each row execute function public.notify_table();
drop trigger if exists sessions_notify on public.table_sessions;
create trigger sessions_notify after insert or update on public.table_sessions for each row execute function public.notify_table();
drop trigger if exists calls_notify on public.service_calls;
create trigger calls_notify after insert or update on public.service_calls for each row execute function public.notify_table();

-- ---------- RLS ----------
alter table public.dining_tables  enable row level security;
alter table public.table_sessions enable row level security;
alter table public.orders         enable row level security;
alter table public.order_items    enable row level security;
alter table public.service_calls  enable row level security;

create policy "mesas: personal lee" on public.dining_tables for select to authenticated using ((select public.is_staff()));
create policy "mesas: gerencia crea" on public.dining_tables for insert to authenticated with check ((select public.is_manager()));
create policy "mesas: gerencia edita" on public.dining_tables for update to authenticated
  using ((select public.is_manager())) with check ((select public.is_manager()));
create policy "mesas: gerencia elimina" on public.dining_tables for delete to authenticated using ((select public.is_manager()));

create policy "cuentas: personal lee" on public.table_sessions for select to authenticated using ((select public.is_staff()));
create policy "cuentas: personal edita" on public.table_sessions for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "pedidos: personal lee" on public.orders for select to authenticated using ((select public.is_staff()));
create policy "pedidos: personal edita" on public.orders for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "platos pedidos: personal lee" on public.order_items for select to authenticated using ((select public.is_staff()));
create policy "platos pedidos: personal edita" on public.order_items for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "llamadas: personal lee" on public.service_calls for select to authenticated using ((select public.is_staff()));
create policy "llamadas: personal edita" on public.service_calls for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));

-- Permisos de columnas: el personal solo cambia estados (los precios no se tocan)
revoke all on public.dining_tables, public.table_sessions, public.orders, public.order_items, public.service_calls from anon, authenticated;
revoke all on sequence public.order_number_seq from anon, authenticated;
grant select on public.dining_tables, public.table_sessions, public.orders, public.order_items, public.service_calls to authenticated;
grant insert, update, delete on public.dining_tables to authenticated;
grant update (status, reject_reason) on public.orders to authenticated;
grant update (status) on public.order_items to authenticated;
grant update (status) on public.service_calls to authenticated;
grant update (bill_requested) on public.table_sessions to authenticated;
grant select, insert, update, delete on public.admins to authenticated;

-- ---------- Funciones públicas (las usa el celular del cliente) ----------

-- Datos de la mesa a partir del código del QR
create or replace function public.table_info(p_token text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', t.id, 'label', t.label, 'area', t.area,
    'menu_slug', m.slug,
    'ordering_enabled', s.ordering_enabled,
    'ordering_note', s.ordering_note,
    'name', s.name, 'whatsapp', s.whatsapp)
  from public.dining_tables t
  left join public.menus m on m.id = t.menu_id and m.active
  cross join public.site_settings s
  where t.token = p_token and t.active and s.id = 1;
$$;

-- Estado de la cuenta abierta de la mesa: pedidos, platos y llamadas
create or replace function public.table_status(p_token text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_table uuid; v_sess public.table_sessions;
begin
  select id into v_table from public.dining_tables where token = p_token and active;
  if v_table is null then return null; end if;
  select * into v_sess from public.table_sessions where table_id = v_table and status = 'abierta';
  if v_sess.id is null then
    return jsonb_build_object('session', null, 'orders', '[]'::jsonb, 'calls', '[]'::jsonb);
  end if;
  return jsonb_build_object(
    'session', jsonb_build_object('id', v_sess.id, 'opened_at', v_sess.opened_at, 'bill_requested', v_sess.bill_requested,
      'total', (select coalesce(sum(o.total), 0) from public.orders o where o.session_id = v_sess.id and o.status not in ('rechazado','cancelado'))),
    'orders', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', o.id, 'number', o.number, 'status', o.status, 'total', o.total, 'note', o.note,
        'reject_reason', o.reject_reason, 'created_at', o.created_at, 'customer_name', o.customer_name,
        'items', (select coalesce(jsonb_agg(jsonb_build_object('name', i.name, 'qty', i.qty, 'unit_price', i.unit_price,
                   'options', i.options, 'note', i.note, 'status', i.status, 'station', i.station) order by i.created_at), '[]'::jsonb)
                  from public.order_items i where i.order_id = o.id)
      ) order by o.created_at desc)
      from public.orders o where o.session_id = v_sess.id), '[]'::jsonb),
    'calls', coalesce((select jsonb_agg(jsonb_build_object('kind', c.kind, 'created_at', c.created_at))
      from public.service_calls c where c.session_id = v_sess.id and c.status = 'pendiente'), '[]'::jsonb)
  );
end $$;

-- Enviar un pedido. Los precios salen siempre de la carta, nunca del celular.
-- p_items: [{ "id": uuid, "qty": 2, "note": "sin cebolla", "options": [{ "group": "Término", "choice": "3/4" }] }]
create or replace function public.place_order(p_token text, p_items jsonb, p_note text default null, p_name text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_staff boolean := public.is_staff();
  v_table public.dining_tables;
  v_set public.site_settings;
  v_sess uuid;
  v_order uuid;
  v_number bigint;
  v_status text;
  v_total numeric(10,2) := 0;
  v_line jsonb; v_item record; v_qty int; v_unit numeric(10,2); v_opts jsonb; v_sel jsonb;
  v_group jsonb; v_choice jsonb; v_count int; v_max int;
begin
  select * into v_table from public.dining_tables where token = p_token and active;
  if v_table.id is null then raise exception 'MESA_INVALIDA' using hint = 'Este código QR no es válido. Pida ayuda al mesero.'; end if;
  select * into v_set from public.site_settings where id = 1;
  if not v_staff and not v_set.ordering_enabled then
    raise exception 'PEDIDOS_PAUSADOS' using hint = 'Los pedidos desde el celular están pausados en este momento. Llame al mesero.';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'PEDIDO_VACIO' using hint = 'Agregue al menos un plato.';
  end if;
  if jsonb_array_length(p_items) > 40 then
    raise exception 'PEDIDO_GRANDE' using hint = 'El pedido es muy grande. Pida ayuda al mesero.';
  end if;
  if not v_staff and (select count(*) from public.orders
      where table_id = v_table.id and created_at > now() - interval '2 minutes') >= 3 then
    raise exception 'DEMASIADOS_PEDIDOS' using hint = 'Ya enviaron varios pedidos seguidos. Espere un momento o llame al mesero.';
  end if;

  -- Cuenta abierta de la mesa (o una nueva)
  select id into v_sess from public.table_sessions where table_id = v_table.id and status = 'abierta';
  if v_sess is null then
    insert into public.table_sessions (table_id) values (v_table.id)
      on conflict (table_id) where status = 'abierta' do nothing returning id into v_sess;
    if v_sess is null then
      select id into v_sess from public.table_sessions where table_id = v_table.id and status = 'abierta';
    end if;
  end if;

  if v_staff or v_set.order_confirm = 'ninguno' then
    v_status := 'confirmado';
  elsif v_set.order_confirm = 'primero' and exists (
      select 1 from public.orders where session_id = v_sess and status in ('confirmado','preparando','listo','entregado')) then
    v_status := 'confirmado';
  else
    v_status := 'enviado';
  end if;

  insert into public.orders (session_id, table_id, status, source, customer_name, note, created_by)
  values (v_sess, v_table.id, v_status, case when v_staff then 'mesero' else 'qr' end,
          nullif(left(trim(coalesce(p_name, '')), 60), ''), nullif(left(trim(coalesce(p_note, '')), 500), ''),
          case when v_staff then (select auth.uid()) end)
  returning id, number into v_order, v_number;

  for v_line in select * from jsonb_array_elements(p_items) loop
    select i.id, i.name, i.price, i.is_available, i.options, c.station
      into v_item
      from public.menu_items i
      join public.menu_categories c on c.id = i.category_id and c.active
      join public.menus m on m.id = c.menu_id and m.active
      where i.id = (v_line->>'id')::uuid;
    if v_item.id is null then raise exception 'PLATO_NO_EXISTE' using hint = 'Uno de los platos ya no está en el menú. Actualice la página.'; end if;
    if not v_item.is_available then
      raise exception 'PLATO_AGOTADO' using hint = format('“%s” se acaba de agotar. Quítelo del pedido para continuar.', v_item.name);
    end if;
    if v_item.price is null then
      raise exception 'PLATO_SIN_PRECIO' using hint = format('“%s” se pide directamente al mesero.', v_item.name);
    end if;
    v_qty := coalesce((v_line->>'qty')::int, 1);
    if v_qty < 1 or v_qty > 20 then raise exception 'CANTIDAD' using hint = 'La cantidad debe estar entre 1 y 20.'; end if;

    -- Opciones elegidas, validadas contra las del plato
    v_unit := v_item.price;
    v_opts := '[]'::jsonb;
    v_sel := coalesce(v_line->'options', '[]'::jsonb);
    if jsonb_typeof(v_sel) <> 'array' then v_sel := '[]'::jsonb; end if;
    for v_group in select * from jsonb_array_elements(v_item.options) loop
      v_count := 0;
      v_max := greatest(coalesce((v_group->>'max')::int, 1), 1);
      for v_choice in select * from jsonb_array_elements(coalesce(v_group->'choices', '[]'::jsonb)) loop
        if exists (select 1 from jsonb_array_elements(v_sel) s
                   where s->>'group' = v_group->>'name' and s->>'choice' = v_choice->>'name') then
          v_count := v_count + 1;
          v_unit := v_unit + coalesce((v_choice->>'price')::numeric, 0);
          v_opts := v_opts || jsonb_build_array(jsonb_build_object('group', v_group->>'name', 'choice', v_choice->>'name',
                      'price', coalesce((v_choice->>'price')::numeric, 0)));
        end if;
      end loop;
      if coalesce((v_group->>'required')::boolean, false) and v_count = 0 then
        raise exception 'OPCION_REQUERIDA' using hint = format('Elija “%s” para %s.', v_group->>'name', v_item.name);
      end if;
      if v_count > v_max then
        raise exception 'OPCION_MAX' using hint = format('En “%s” puede elegir hasta %s.', v_group->>'name', v_max);
      end if;
    end loop;

    insert into public.order_items (order_id, menu_item_id, name, qty, unit_price, options, note, station)
    values (v_order, v_item.id, v_item.name, v_qty, v_unit, v_opts,
            nullif(left(trim(coalesce(v_line->>'note', '')), 200), ''), v_item.station);
    v_total := v_total + v_unit * v_qty;
  end loop;

  update public.orders set total = v_total where id = v_order;
  return jsonb_build_object('id', v_order, 'number', v_number, 'status', v_status, 'total', v_total);
end $$;

-- Llamar al mesero o pedir la cuenta
create or replace function public.call_staff(p_token text, p_kind text, p_payment text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare v_table uuid; v_sess uuid;
begin
  if p_kind not in ('mesero','cuenta') then raise exception 'TIPO' using hint = 'Solicitud no válida.'; end if;
  if p_payment is not null and p_payment not in ('efectivo','tarjeta','transferencia','mixto') then
    raise exception 'PAGO' using hint = 'Método de pago no válido.';
  end if;
  select id into v_table from public.dining_tables where token = p_token and active;
  if v_table is null then raise exception 'MESA_INVALIDA' using hint = 'Este código QR no es válido.'; end if;
  select id into v_sess from public.table_sessions where table_id = v_table and status = 'abierta';
  if p_kind = 'cuenta' and v_sess is null then
    raise exception 'SIN_CUENTA' using hint = 'Aún no hay pedidos en esta mesa.';
  end if;
  if exists (select 1 from public.service_calls where table_id = v_table and kind = p_kind and status = 'pendiente') then
    return jsonb_build_object('ok', true, 'already', true);
  end if;
  insert into public.service_calls (table_id, session_id, kind, payment_method) values (v_table, v_sess, p_kind, p_payment);
  if p_kind = 'cuenta' then update public.table_sessions set bill_requested = true where id = v_sess; end if;
  return jsonb_build_object('ok', true, 'already', false);
end $$;

-- Agotado en vivo desde cocina o bar
create or replace function public.set_item_available(p_item uuid, p_available boolean)
returns void language plpgsql volatile security definer set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'SIN_PERMISO' using hint = 'No tiene permiso.'; end if;
  update public.menu_items set is_available = p_available where id = p_item;
end $$;

-- Cerrar la cuenta de una mesa (cobrar)
create or replace function public.close_session(p_session uuid, p_payment text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare v_total numeric(10,2); v_role text := public.staff_role();
begin
  if v_role is null or v_role in ('cocina','bar','editor') then raise exception 'SIN_PERMISO' using hint = 'No tiene permiso para cobrar.'; end if;
  if p_payment not in ('efectivo','tarjeta','transferencia','mixto') then raise exception 'PAGO' using hint = 'Elija el método de pago.'; end if;
  select coalesce(sum(total), 0) into v_total from public.orders where session_id = p_session and status not in ('rechazado','cancelado');
  update public.orders set status = 'entregado' where session_id = p_session and status in ('confirmado','preparando','listo');
  update public.orders set status = 'cancelado', reject_reason = coalesce(reject_reason, 'Cuenta cerrada sin confirmar')
    where session_id = p_session and status = 'enviado';
  update public.service_calls set status = 'atendida', attended_at = now() where session_id = p_session and status = 'pendiente';
  update public.table_sessions set status = 'cerrada', closed_at = now(), closed_by = (select auth.uid()),
    payment_method = p_payment, total = v_total, bill_requested = false
    where id = p_session and status = 'abierta';
  return jsonb_build_object('total', v_total);
end $$;

-- Reporte de ventas (dueño y administradores)
create or replace function public.sales_report(p_from date, p_to date)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_from timestamptz; v_to timestamptz;
begin
  if not public.is_manager() then raise exception 'SIN_PERMISO' using hint = 'Solo gerencia puede ver ventas.'; end if;
  v_from := (p_from::timestamp at time zone 'America/Managua');
  v_to := ((p_to + 1)::timestamp at time zone 'America/Managua');
  return jsonb_build_object(
    'totals', (select jsonb_build_object(
        'sales', coalesce(sum(o.total), 0),
        'orders', count(*),
        'tables', count(distinct o.session_id),
        'qr_orders', count(*) filter (where o.source = 'qr'),
        'avg_ticket', coalesce(round(sum(o.total) / nullif(count(distinct o.session_id), 0), 2), 0),
        'avg_prep_min', round(extract(epoch from avg(o.ready_at - o.confirmed_at) filter (where o.ready_at is not null and o.confirmed_at is not null)) / 60.0, 1),
        'rejected', (select count(*) from public.orders r where r.created_at >= v_from and r.created_at < v_to and r.status = 'rechazado'))
      from public.orders o where o.created_at >= v_from and o.created_at < v_to and o.status not in ('rechazado','cancelado')),
    'top_items', coalesce((select jsonb_agg(x order by x.qty desc) from (
        select i.name, sum(i.qty)::int as qty, sum(i.qty * i.unit_price) as sales
        from public.order_items i join public.orders o on o.id = i.order_id
        where o.created_at >= v_from and o.created_at < v_to and i.status <> 'cancelado' and o.status not in ('rechazado','cancelado')
        group by i.name order by sum(i.qty) desc limit 15) x), '[]'::jsonb),
    'by_area', coalesce((select jsonb_agg(x order by x.sales desc) from (
        select t.area, sum(o.total) as sales, count(*)::int as orders
        from public.orders o join public.dining_tables t on t.id = o.table_id
        where o.created_at >= v_from and o.created_at < v_to and o.status not in ('rechazado','cancelado')
        group by t.area) x), '[]'::jsonb),
    'by_hour', coalesce((select jsonb_agg(x order by x.hour) from (
        select extract(hour from (o.created_at at time zone 'America/Managua'))::int as hour, count(*)::int as orders, sum(o.total) as sales
        from public.orders o where o.created_at >= v_from and o.created_at < v_to and o.status not in ('rechazado','cancelado')
        group by 1) x), '[]'::jsonb),
    'by_payment', coalesce((select jsonb_agg(x order by x.sales desc) from (
        select s.payment_method as method, sum(s.total) as sales, count(*)::int as tables
        from public.table_sessions s where s.closed_at >= v_from and s.closed_at < v_to and s.status = 'cerrada'
        group by s.payment_method) x), '[]'::jsonb),
    'by_station', coalesce((select jsonb_agg(x) from (
        select i.station, round(extract(epoch from avg(i.ready_at - coalesce(i.started_at, o.confirmed_at))) / 60.0, 1) as avg_min, sum(i.qty)::int as qty
        from public.order_items i join public.orders o on o.id = i.order_id
        where o.created_at >= v_from and o.created_at < v_to and i.ready_at is not null
        group by i.station) x), '[]'::jsonb)
  );
end $$;

revoke all on function public.table_info(text), public.table_status(text), public.place_order(text, jsonb, text, text),
  public.call_staff(text, text, text), public.set_item_available(uuid, boolean), public.close_session(uuid, text),
  public.sales_report(date, date) from public;
grant execute on function public.table_info(text), public.table_status(text), public.place_order(text, jsonb, text, text),
  public.call_staff(text, text, text) to anon, authenticated;
grant execute on function public.set_item_available(uuid, boolean), public.close_session(uuid, text),
  public.sales_report(date, date) to authenticated;
revoke execute on function public.orders_before_update(), public.order_items_before_update(), public.order_items_sync_order(),
  public.orders_sync_items(), public.notify_table() from public, anon, authenticated;

-- ---------- Tiempo real ----------
do $$
declare t text;
begin
  foreach t in array array['orders','order_items','service_calls','table_sessions','menu_items','dining_tables'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

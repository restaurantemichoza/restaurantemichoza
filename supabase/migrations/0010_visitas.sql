-- Estadísticas de visitas del sitio web.
-- Cada página vista queda en page_views. Nadie la lee directamente: los
-- visitantes solo registran (track_view) y el panel consulta resúmenes
-- (visit_overview, visit_report) que exigen ser administrador.
-- Definición usada en el panel: 1 visita = 1 persona (navegador) en 1 día.

create table if not exists public.page_views (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  visitor_id text not null check (char_length(visitor_id) between 8 and 64),
  path text not null check (char_length(path) between 1 and 200),
  referrer text check (char_length(referrer) <= 120),
  device text check (device in ('movil', 'tableta', 'computadora')),
  tz text check (char_length(tz) <= 48)
);
create index if not exists page_views_created_idx on public.page_views (created_at);
create index if not exists page_views_visitor_idx on public.page_views (visitor_id, created_at);

alter table public.page_views enable row level security;
revoke all on public.page_views from anon, authenticated;

-- Registro público de una página vista (con límites contra abuso)
create or replace function public.track_view(p_visitor text, p_path text, p_referrer text default null, p_device text default null, p_tz text default null)
returns void language plpgsql volatile security definer set search_path = '' as $$
begin
  if p_visitor is null or p_visitor !~ '^[A-Za-z0-9-]{8,64}$' then return; end if;
  if p_path is null or left(p_path, 1) <> '/' or p_path like '/admin%' then return; end if;
  -- La misma página recargada en menos de 10 s no cuenta dos veces
  if exists (select 1 from public.page_views v where v.visitor_id = p_visitor and v.path = left(p_path, 200)
             and v.created_at > now() - interval '10 seconds') then return; end if;
  -- Tope por navegador y día
  if (select count(*) from public.page_views v where v.visitor_id = p_visitor and v.created_at > now() - interval '1 day') >= 300 then return; end if;
  insert into public.page_views (visitor_id, path, referrer, device, tz)
  values (p_visitor, left(p_path, 200), nullif(left(lower(p_referrer), 120), ''),
          case when p_device in ('movil', 'tableta', 'computadora') then p_device end,
          nullif(left(p_tz, 48), ''));
end $$;

-- Fecha local de Nicaragua
create or replace function public.mz_local(t timestamptz)
returns timestamp language sql immutable set search_path = '' as $$ select t at time zone 'America/Managua' $$;

-- Origen de la visita según el sitio que la envió
create or replace function public.visit_source(r text)
returns text language sql immutable set search_path = '' as $$
  select case
    when r is null or r = '' then 'Directo'
    when r ~ '(^|\.)google\.' then 'Google'
    when r ~ '(facebook|^fb\.|\.fb\.|m\.me$)' then 'Facebook'
    when r ~ 'instagram' then 'Instagram'
    when r ~ 'tiktok' then 'TikTok'
    when r ~ '(whatsapp|wa\.me)' then 'WhatsApp'
    when r ~ '(bing\.|yahoo\.|duckduckgo\.|ecosia\.)' then 'Otros buscadores'
    when r ~ '(t\.co$|twitter|x\.com)' then 'X (Twitter)'
    else 'Otros sitios' end
$$;

-- Tarjetas: hoy, esta semana y este mes, comparados con el periodo anterior
-- hasta la misma hora (por ejemplo, hoy hasta las 3 p.m. contra ayer hasta las 3 p.m.)
create or replace function public.visit_overview()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  n timestamp := now() at time zone 'America/Managua';
  d0 timestamp := date_trunc('day', n);
  w0 timestamp := date_trunc('week', n);   -- lunes
  m0 timestamp := date_trunc('month', n);
  res jsonb := '{}';
  k text; a timestamp; b timestamp; pa timestamp; pb timestamp;
begin
  if not public.is_admin() then raise exception 'SIN_PERMISO' using hint = 'Solo administradores pueden ver las estadísticas.'; end if;
  foreach k in array array['today', 'week', 'month'] loop
    if k = 'today' then a := d0; pa := d0 - interval '1 day'; pb := n - interval '1 day';
    elsif k = 'week' then a := w0; pa := w0 - interval '7 days'; pb := n - interval '7 days';
    else a := m0; pa := m0 - interval '1 month'; pb := least(n - interval '1 month', m0); end if;
    b := n;
    res := res || jsonb_build_object(k, (
      select jsonb_build_object(
        'visits', count(distinct (v.visitor_id, public.mz_local(v.created_at)::date)) filter (where public.mz_local(v.created_at) >= a and public.mz_local(v.created_at) <= b),
        'views', count(*) filter (where public.mz_local(v.created_at) >= a and public.mz_local(v.created_at) <= b),
        'visitors', count(distinct v.visitor_id) filter (where public.mz_local(v.created_at) >= a and public.mz_local(v.created_at) <= b),
        'prev_visits', count(distinct (v.visitor_id, public.mz_local(v.created_at)::date)) filter (where public.mz_local(v.created_at) >= pa and public.mz_local(v.created_at) <= pb))
      from public.page_views v
      where v.created_at >= (pa at time zone 'America/Managua')));
  end loop;
  return res || jsonb_build_object(
    'total_visitors', (select count(distinct visitor_id) from public.page_views),
    'since', (select min(created_at) from public.page_views));
end $$;

-- Gráfico y detalle. p_unit: 'day' (últimos 30 días), 'week' (12 semanas), 'month' (12 meses)
create or replace function public.visit_report(p_unit text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  n timestamp := now() at time zone 'America/Managua';
  step interval; cnt int; first_p timestamp; v_from timestamptz;
begin
  if not public.is_admin() then raise exception 'SIN_PERMISO' using hint = 'Solo administradores pueden ver las estadísticas.'; end if;
  if p_unit = 'day' then step := interval '1 day'; cnt := 30;
  elsif p_unit = 'week' then step := interval '1 week'; cnt := 12;
  elsif p_unit = 'month' then step := interval '1 month'; cnt := 12;
  else raise exception 'UNIDAD_INVALIDA'; end if;
  first_p := date_trunc(p_unit, n) - step * (cnt - 1);
  v_from := first_p at time zone 'America/Managua';

  return (
    with v as (
      select pv.*, public.mz_local(pv.created_at) as lt, public.mz_local(pv.created_at)::date as ld
      from public.page_views pv where pv.created_at >= v_from
    ),
    -- primera página de cada visita (persona + día): de dónde llegó
    firsts as (
      select distinct on (visitor_id, ld) visitor_id, ld, referrer, device, tz, lt
      from v order by visitor_id, ld, lt
    ),
    periods as (select generate_series(first_p, date_trunc(p_unit, n), step) as p)
    select jsonb_build_object(
      'series', (select jsonb_agg(jsonb_build_object(
          'period', to_char(p.p, 'YYYY-MM-DD'),
          'visits', (select count(*) from firsts f where date_trunc(p_unit, f.ld::timestamp) = p.p),
          'visitors', (select count(distinct f.visitor_id) from firsts f where date_trunc(p_unit, f.ld::timestamp) = p.p),
          'views', (select count(*) from v where date_trunc(p_unit, v.lt) = p.p)) order by p.p) from periods p),
      'totals', jsonb_build_object(
          'visits', (select count(*) from firsts),
          'visitors', (select count(distinct visitor_id) from firsts),
          'views', (select count(*) from v),
          'new_visitors', (select count(*) from (select visitor_id from v group by visitor_id) x
                           where not exists (select 1 from public.page_views o where o.visitor_id = x.visitor_id and o.created_at < v_from))),
      'pages', coalesce((select jsonb_agg(x order by x.views desc) from (
          select path, count(*) as views, count(distinct visitor_id) as visitors from v group by path order by count(*) desc limit 10) x), '[]'),
      'sources', coalesce((select jsonb_agg(x order by x.visits desc) from (
          select public.visit_source(referrer) as source, count(*) as visits from firsts group by 1) x), '[]'),
      'devices', coalesce((select jsonb_agg(x order by x.visits desc) from (
          select coalesce(device, 'computadora') as device, count(*) as visits from firsts group by 1) x), '[]'),
      'zones', coalesce((select jsonb_agg(x order by x.visits desc) from (
          select coalesce(tz, '') as tz, count(*) as visits from firsts group by 1 order by 2 desc limit 12) x), '[]'),
      'hours', (select jsonb_agg(jsonb_build_object('hour', h, 'visits',
          (select count(*) from firsts f where extract(hour from f.lt) = h)) order by h) from generate_series(0, 23) h)
    )
  );
end $$;

revoke all on function public.track_view(text, text, text, text, text), public.visit_overview(), public.visit_report(text) from public, anon, authenticated;
grant execute on function public.track_view(text, text, text, text, text) to anon, authenticated;
grant execute on function public.visit_overview(), public.visit_report(text) to authenticated;
revoke all on function public.mz_local(timestamptz), public.visit_source(text) from public, anon, authenticated;
grant execute on function public.mz_local(timestamptz), public.visit_source(text) to authenticated;

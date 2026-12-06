-- Eventos públicos con indicador de "próximo" calculado en la base de datos
create view public.public_events with (security_invoker = true) as
  select e.*, (coalesce(e.ends_at, e.starts_at + interval '6 hours') >= now()) as upcoming
  from public.events e where e.active;
grant select on public.public_events to anon, authenticated;

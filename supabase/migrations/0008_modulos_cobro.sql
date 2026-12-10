-- ¿La persona conectada tiene habilitada esta pantalla? (dueño y administradores: todas)
create or replace function public.has_module(p_module text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.admins a
    where a.user_id = (select auth.uid()) and a.active
      and (a.role in ('owner','admin')
        or p_module = any(coalesce(a.modules, case a.role
             when 'mesero' then array['comandas','caja']
             when 'caja' then array['caja','comandas']
             when 'cocina' then array['cocina']
             when 'bar' then array['bar']
             else array[]::text[] end)))
  );
$$;
revoke all on function public.has_module(text) from public;
grant execute on function public.has_module(text) to authenticated;

-- Cobrar: quien tenga la pantalla de caja
create or replace function public.close_session(p_session uuid, p_payment text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare v_total numeric(10,2);
begin
  if not public.has_module('caja') then raise exception 'SIN_PERMISO' using hint = 'No tiene permiso para cobrar.'; end if;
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

-- Permisos explícitos de la Data API (los proyectos nuevos no los otorgan por defecto)
revoke all on all tables in schema public from anon, authenticated;

grant select on public.site_settings, public.menus, public.menu_categories, public.menu_items,
  public.promotions, public.active_promotions, public.events, public.spaces, public.gallery_images
  to anon, authenticated;
grant insert on public.messages to anon, authenticated;

grant update on public.site_settings to authenticated;
grant insert, update, delete on public.menus, public.menu_categories, public.menu_items,
  public.promotions, public.events, public.spaces, public.gallery_images to authenticated;
grant select, update, delete on public.messages to authenticated;
grant select, insert, update, delete on public.admins to authenticated;

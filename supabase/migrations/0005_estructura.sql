-- Estructura (diseño) de la página: se elige en Panel → Apariencia.
-- 'auto' usa la estructura sugerida por el estilo activo. No modifica datos existentes.
alter table public.site_settings
  add column if not exists layout text not null default 'auto';

alter table public.site_settings
  add constraint site_settings_layout_format check (layout ~ '^[a-z0-9-]{1,40}$');

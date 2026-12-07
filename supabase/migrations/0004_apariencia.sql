-- Apariencia del sitio: estilo de página, animación del logotipo y decoración animada.
-- Solo agrega columnas con valores por defecto: no modifica datos existentes.
alter table public.site_settings
  add column if not exists theme text not null default 'clasico',
  add column if not exists intro_style text not null default 'auto',
  add column if not exists theme_decor boolean not null default true;

alter table public.site_settings
  add constraint site_settings_theme_format check (theme ~ '^[a-z0-9-]{1,40}$'),
  add constraint site_settings_intro_format check (intro_style ~ '^[a-z0-9-]{1,40}$');

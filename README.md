# Restaurante Mi Choza — sitio web y panel administrativo

Sitio oficial de **Restaurante Mi Choza** (Juigalpa, Chontales), con panel para administrar todo el contenido sin programador.

- **Sitio público:** inicio con animación del logotipo, menús (Mi Choza, Sports Bar y Ta' Rico), promociones, eventos con formulario de cotización, galería y contacto.
- **Temas:** modo claro (predeterminado) y modo oscuro, con botón 🌙/☀️ en el encabezado. La preferencia se guarda en el navegador.
- **Panel administrativo:** `/admin`.
- **Tecnología:** solo **GitHub** + **Supabase**.
  - **GitHub Pages** sirve el sitio. Es estático, se compila con Next.js 16 y Tailwind CSS 4 en GitHub Actions.
  - **Supabase** guarda la base de datos, los usuarios y las imágenes.
  - Cada página lee Supabase desde el navegador, así que lo que se guarda en el panel aparece **al instante**, sin volver a publicar.

---

## 1. Desarrollo local

```bash
npm install
cp .env.example .env.local   # complete los valores
npm run dev                  # http://localhost:3000
```

### Variables de entorno

| Variable | Valor |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase (`https://xxxx.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clave publicable (`sb_publishable_…`) |
| `NEXT_PUBLIC_SITE_URL` | `https://michozarestaurante.com` |
| `NEXT_PUBLIC_BASE_PATH` | Vacío en local. En GitHub Pages lo pone el flujo automáticamente. |

Ninguna de estas claves es secreta. La seguridad la da Row Level Security (RLS) en la base de datos.
En GitHub ya están escritas dentro de `.github/workflows/deploy.yml`, así que no hay que configurar nada.

## 2. Base de datos (Supabase)

Las migraciones están en `supabase/migrations/` y ya están aplicadas en el proyecto actual. Para un proyecto nuevo:

1. Ejecute, en orden, `0001_init.sql`, `0002_grants.sql` y `0003_events_view.sql` en el SQL Editor.
2. Cargue el contenido inicial con `supabase/seed.sql`, que se genera con `python3 scripts/seed.py`.
3. Suba las imágenes al bucket público `media`.
4. Cree el usuario administrador en **Authentication → Users**.
5. Agregue el administrador a la tabla `admins`:

   ```sql
   insert into public.admins (user_id, role)
   select id, 'owner' from auth.users where email = 'correo@ejemplo.com';
   ```

### Configuración de autenticación (importante)

En **Authentication → URL Configuration**:

- **Site URL:** la dirección del sitio (`https://<cuenta>.github.io/<repositorio>/` o `https://michozarestaurante.com`)
- **Redirect URLs:** agregue la misma dirección seguida de `admin/restablecer/`, por ejemplo `https://michozarestaurante.com/admin/restablecer/`

Sin esto, el enlace de "¿Olvidó su contraseña?" no funcionará.

Se recomienda también activar **Leaked password protection** en *Authentication → Providers → Email*.

## 3. Publicar en GitHub Pages

1. En el repositorio, vaya a **Settings → Pages** y en **Build and deployment → Source** elija **GitHub Actions**.
2. Suba los cambios a `main`. El flujo **Publicar sitio** compila y publica solo.
   - El progreso se ve en la pestaña **Actions**.
3. El sitio queda en `https://<cuenta>.github.io/<repositorio>/`.

Para publicar de nuevo a mano: **Actions → Publicar sitio → Run workflow**.
El flujo además se ejecuta solo todos los días, para que Google vea el contenido más reciente.

> Cambios de contenido (precios, promociones, fotos, horario…) **no necesitan publicar**: se ven al instante.
> Solo un **menú nuevo** (no un plato nuevo) necesita esperar la publicación diaria o un "Run workflow" para tener su propia página.

### Dominio propio (michozarestaurante.com)

1. En **Settings → Pages → Custom domain**, escriba `michozarestaurante.com` y guarde.
2. En su proveedor de dominio, cree estos registros DNS:
   - Cuatro registros `A` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME www` → `<cuenta>.github.io`
3. Active **Enforce HTTPS**.
4. Ejecute **Actions → Publicar sitio → Run workflow** para que el sitio deje de usar la carpeta `/<repositorio>/`.

Las URLs del sitio anterior de WordPress (`/menu-mi-choza-2`, `/contactenos`, etc.) redirigen a las nuevas.

## 4. Uso del panel (`/admin`)

| Sección | Qué permite |
|---|---|
| **Inicio** | Resumen: mensajes nuevos, platos, promociones activas. |
| **Mensajes** | Reservas y cotizaciones del formulario. Responder por WhatsApp con un toque. |
| **Menús y platos** | Cambiar precios, fotos y descripciones; marcar platos como *agotado* o *recomendado*; crear categorías y ordenar. |
| **Promociones** | Con fecha de inicio y fin: se muestran y ocultan solas. |
| **Eventos** | Partidos, karaoke y fechas especiales. Los pasados quedan en "eventos anteriores". |
| **Espacios** | Restaurante, terraza, Sports Bar, Runaway Club, etc. |
| **Galería** | Subir varias fotos a la vez, también desde el celular. Se optimizan automáticamente. |
| **Información del sitio** | Teléfonos, WhatsApp, horario, dirección, mapa, anuncio superior, fotos de portada, historia y redes. |
| **Mi cuenta** | Cambiar contraseña. |

Todo lo que se guarda se publica en el sitio **al instante**.

## 5. Estructura

```
src/app/(site)/      páginas públicas
src/app/admin/       panel administrativo
src/components/      componentes (site, admin, ui)
src/lib/             datos (caché), formato, SEO, clientes Supabase
supabase/            migraciones y datos iniciales
scripts/seed.py      contenido inicial (menús transcritos, promos, galería)
```

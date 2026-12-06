# Restaurante Mi Choza — sitio web y panel administrativo

Sitio oficial de **Restaurante Mi Choza** (Juigalpa, Chontales), con panel para administrar todo el contenido sin programador.

- **Sitio público:** inicio con animación del logotipo, menús (Mi Choza, Sports Bar y Ta' Rico), promociones, eventos con formulario de cotización, galería y contacto.
- **Temas:** modo claro (predeterminado) y modo oscuro, con botón 🌙/☀️ en el encabezado. La preferencia se guarda en el navegador.
- **Panel administrativo:** `/admin`.
- **Tecnología:** Next.js 16 (App Router), Tailwind CSS 4 y Supabase (base de datos, autenticación y almacenamiento de imágenes).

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

Ninguna de estas claves es secreta. La seguridad la da Row Level Security (RLS) en la base de datos.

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

- **Site URL:** `https://michozarestaurante.com`
- **Redirect URLs:** agregue `https://michozarestaurante.com/admin/restablecer`

Sin esto, el enlace de "¿Olvidó su contraseña?" no funcionará.

Se recomienda también activar **Leaked password protection** en *Authentication → Providers → Email*.

## 3. Publicar en Vercel

1. Importe este repositorio en [vercel.com/new](https://vercel.com/new).
2. Agregue las tres variables de entorno de la tabla anterior.
3. Pulse **Deploy**.
4. Agregue el dominio en **Settings → Domains** con `michozarestaurante.com` y `www`.
5. Cambie los DNS en su proveedor de dominio según las indicaciones de Vercel:
   - Registro `A` → `76.76.21.21`
   - `CNAME www` → `cname.vercel-dns.com`

Las URLs del sitio anterior de WordPress (`/menu-mi-choza-2`, `/contactenos`, etc.) redirigen automáticamente a las nuevas.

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

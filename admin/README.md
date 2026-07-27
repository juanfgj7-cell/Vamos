# VAMOS — Panel admin

Panel de administración de la plataforma VAMOS. Next.js (App Router), Server Components y Server Actions — sin API propia, todo se apoya en la API del backend.

## Requisitos

- Node.js 18+
- Backend corriendo (ver [../backend/README.md](../backend/README.md))
- Una cuenta con rol `ADMIN` (ver más abajo cómo crear la primera)

## Configuración

```bash
npm install
cp .env.local.example .env.local
```

`.env.local` solo necesita `BACKEND_URL` (para las peticiones servidor-a-servidor) y `BACKEND_ORIGIN` (para armar enlaces a archivos subidos, ej. documentos de verificación). Los valores por defecto ya apuntan a `http://localhost:3000`.

## Crear el primer administrador

No existe ningún endpoint para crear un admin (sería un enorme hueco de seguridad exponerlo). Primero regístrate como usuario normal desde la app o el backend, y luego promuévete desde `backend/`:

```bash
cd ../backend
node scripts/create-admin.js tu-correo@ejemplo.com
```

Si ya habías iniciado sesión antes de promoverte, necesitas volver a hacer login — el rol viaja "horneado" dentro del JWT, y el token viejo sigue diciendo `USER` hasta que se emite uno nuevo.

## Ejecutar

```bash
npm run dev
```

El panel queda en **http://localhost:3001** (puerto distinto al backend, que usa el 3000). Entra con tu cuenta admin.

## Cómo funciona la sesión

- El login es un Server Action que valida contra el backend y **rechaza cualquier cuenta que no sea `ADMIN`**, aunque las credenciales sean correctas.
- Los tokens se guardan en cookies `httpOnly` (no accesibles desde JavaScript del navegador) — access token 15 min, refresh token 7 días.
- **No hay refresco automático de sesión.** Si el access token expira (15 min), la próxima carga de página redirige a `/login`. Esto es una simplificación deliberada: los Server Components no pueden escribir cookies durante el render, así que un refresco silencioso requeriría mover toda la carga de datos a Route Handlers. Para un panel de uso interno y esporádico, volver a loguearse cada 15 min de inactividad es una alternativa razonable.
- Un admin no puede cambiar el estado de otro admin (protección contra bloqueos accidentales/maliciosos entre administradores).

## Páginas

| Ruta | Qué hace |
|---|---|
| `/` | Dashboard con métricas generales |
| `/usuarios` | Buscar/filtrar usuarios, activar/suspender/banear |
| `/verificaciones` | Cola de documentos subidos (cédula, licencia, matrícula, seguro); aprobar la licencia de conducir activa `driverVerified` en el usuario |
| `/viajes` | Todos los viajes de la plataforma (no solo los publicados/activos como en la búsqueda pública); cancelación forzada con motivo |
| `/reservas` | Todas las reservas, solo lectura |

## Testing

```bash
npm run lint
npm test    # Jest + Testing Library (jsdom), vía next/jest
npm run build
```

## Notas

- No se ha probado con múltiples administradores concurrentes ni con un volumen alto de datos (las tablas no tienen scroll virtual ni carga incremental más allá de la paginación del backend).
- Suspender/banear a un usuario revoca todas sus sesiones activas (refresh tokens) en el backend, pero su access token actual (si tenía uno vivo) sigue funcionando hasta que expire naturalmente — es la misma limitación de diseño que ya existía en el resto del sistema, no algo introducido por el panel.

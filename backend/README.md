# VAMOS — Backend

API REST + Socket.io para la plataforma de carpooling VAMOS. Node.js/Express, Prisma sobre PostgreSQL, arquitectura limpia (domain / application / infrastructure / interfaces).

## Requisitos

- Node.js 18+
- PostgreSQL corriendo localmente (o accesible por `DATABASE_URL`)

## Instalación

```bash
npm install
cp .env.example .env   # y completa los valores (ver abajo)
npx prisma migrate deploy
npm run dev
```

El servidor queda en `http://localhost:3000`. Documentación interactiva de la API en `http://localhost:3000/api/docs` (Swagger).

## Variables de entorno

Ver [.env.example](.env.example) para la lista completa con comentarios. Las que requieren atención real:

- `DATABASE_URL` — conexión a PostgreSQL
- `JWT_SECRET` / `JWT_REFRESH_SECRET` — cualquier string en desarrollo, deben cambiarse en producción
- `EMAIL_*` — credenciales SMTP reales si quieres que lleguen los correos de verificación/recuperación (si no se configuran, el registro sigue funcionando, solo falla silenciosamente el envío del correo)
- `MAP_PROVIDER` — `openstreetmap` (por defecto, sin API key) o `google` (requiere `GOOGLE_MAPS_API_KEY`)
- `PAYMENT_GATEWAY` — `manual` (por defecto: efectivo + confirmación manual, sin pasarela real conectada) — ver [Pasarela de pago](#pasarela-de-pago)
- `CORS_ORIGINS` — debe incluir el origen del panel admin (`http://localhost:3001`) y el del bundler de Expo si pruebas la app móvil desde web

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor con recarga automática (nodemon) |
| `npm start` | Servidor sin recarga (producción) |
| `npm run db:generate` | Regenera el cliente de Prisma tras cambiar el schema |
| `npm run db:migrate` | Crea y aplica una migración nueva en desarrollo |
| `npm run db:studio` | Explorador visual de la base de datos |
| `node scripts/create-admin.js correo@ejemplo.com` | Promueve un usuario ya registrado a rol `ADMIN` (necesario para poder entrar al panel admin — no existe otra forma de crear el primer admin) |
| `npm test` | Corre la suite de Jest + Supertest (`tests/unit`, `tests/integration`) — no requiere una base de datos real, los repositorios se mockean |

## Arquitectura

```
src/
  domain/           Entidades e interfaces de repositorio (contratos)
  application/
    use-cases/       Un archivo por caso de uso, organizado por módulo (auth, trips, bookings, vehicles, payments, ratings, messages, tracking, admin)
  infrastructure/
    database/        Repositorios Prisma (una función por consulta, sin lógica de negocio)
    security/        JWT, bcrypt, rate limiting, sanitización
    realtime/         socket.service.js — capa fina para emitir eventos desde los use cases (dispara push automáticamente)
    maps/             Proveedor de mapas intercambiable (OpenStreetMap / Google)
    payments/         Pasarela de pago intercambiable (manual por defecto; ver Pasarela de pago)
    notifications/    push.service.js — notificaciones Expo Push, enganchado a socket.service
    email/            Envío de correos transaccionales
  interfaces/
    http/             Controllers, rutas, middlewares (capa que traduce HTTP <-> use cases)
    socket/            Gateway de Socket.io (autenticación del handshake + eventos de chat/tracking)
  shared/            Errores tipados, validadores Zod
```

Regla general: los controllers no tienen lógica, solo llaman al use case correspondiente y traducen su resultado a JSON. La lógica de negocio vive exclusivamente en `application/use-cases`.

## Módulos principales

- **Auth**: registro, login, verificación de correo, recuperación de contraseña, refresh token con rotación
- **Vehicles**: un vehículo activo por usuario; registrarlo activa `canDrive`
- **Trips**: publicar, buscar, cambiar de estado (`PUBLICADO → EN_CURSO → FINALIZADO`), historial
- **Bookings**: reservar por tramo (no solo origen→destino completo), aceptar/rechazar/cancelar
- **Payments**: se genera automáticamente al finalizar el viaje (efectivo por defecto); el conductor confirma el cobro
- **Ratings**: calificación mutua (conductor↔pasajero) por reserva, una por cada dirección
- **Messages**: chat en tiempo real por reserva, con historial persistido
- **Tracking**: el conductor transmite su ubicación en vivo mientras el viaje está `EN_CURSO` (no se persiste, solo se retransmite)
- **Admin**: gestión de usuarios, cola de verificación de documentos, supervisión de viajes/reservas, estadísticas — todo detrás de `authorize('ADMIN')`

## Eventos de Socket.io

El cliente se conecta con `io(url, { auth: { token: accessToken } })` (el mismo JWT que usa la API REST). Ver el catálogo completo de eventos en [docs/ARQUITECTURA.md](../docs/ARQUITECTURA.md).

## Notificaciones push

Cada vez que un caso de uso llama a `socket.emitToUser(s)`, además de emitir el evento por Socket.io se dispara automáticamente una notificación push vía la Expo Push API (`infrastructure/notifications/push.service.js`) — no hace falta tocar cada caso de uso individualmente. Requiere que el usuario tenga un `pushToken` guardado (`POST /auth/push-token`, lo hace la app móvil al iniciar sesión). Si no lo tiene, se ignora en silencio.

## Pasarela de pago

`PAYMENT_GATEWAY` sigue el mismo patrón de fábrica intercambiable que `MAP_PROVIDER`:

- **`manual`** (por defecto) — sin proveedor real conectado. El flujo sigue siendo efectivo con confirmación manual (`POST /payments/:id/confirm` / `/reject`); `POST /payments/:id/charge` (tarjeta/transferencia) responde `501` explicando que no hay pasarela configurada.
- Para conectar un proveedor real (PayPhone, Kushki, Stripe...): crear `infrastructure/payments/providers/<nombre>.provider.js` extendiendo `IPaymentGateway`, registrarlo en `payment-gateway.factory.js`, y setear `PAYMENT_GATEWAY=<nombre>` + sus credenciales en `.env`.

## Testing

```bash
npm test
```

Suite de Jest (`tests/unit` + `tests/integration`) — 46 tests. Los casos de uso se prueban mockeando los repositorios (sin base de datos real); las pruebas de integración usan Supertest contra `app.js` solo en endpoints que no requieren datos persistidos (`/health`, 404, rechazo de auth sin token).

## Docker

Ver [docker-compose.yml](../docker-compose.yml) en la raíz del monorepo para levantar backend + admin + Postgres juntos con `docker compose up --build`.

## Notas conocidas

- El refresh de token no es automático en el panel admin (ver `admin/README.md`); en la app móvil sí, vía interceptor de axios.
- El proveedor de mapas por defecto es OpenStreetMap (sin costo, sin API key); cambiar a Google requiere una `GOOGLE_MAPS_API_KEY` propia.

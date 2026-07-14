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

## Arquitectura

```
src/
  domain/           Entidades e interfaces de repositorio (contratos)
  application/
    use-cases/       Un archivo por caso de uso, organizado por módulo (auth, trips, bookings, vehicles, payments, ratings, messages, tracking, admin)
  infrastructure/
    database/        Repositorios Prisma (una función por consulta, sin lógica de negocio)
    security/        JWT, bcrypt, rate limiting, sanitización
    realtime/         socket.service.js — capa fina para emitir eventos desde los use cases
    maps/             Proveedor de mapas intercambiable (OpenStreetMap / Google)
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

## Notas conocidas

- El refresh de token no es automático en el panel admin (ver `admin/README.md`); en la app móvil sí, vía interceptor de axios.
- El proveedor de mapas por defecto es OpenStreetMap (sin costo, sin API key); cambiar a Google requiere una `GOOGLE_MAPS_API_KEY` propia.

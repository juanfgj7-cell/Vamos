# VAMOS

Plataforma de carpooling interurbano para Ecuador (modelo tipo BlaBlaCar, no un servicio de taxi). Conecta personas que ya van a viajar entre ciudades con pasajeros que necesitan el mismo trayecto, compartiendo el costo del combustible en vez de reemplazar el transporte en bus.

**Modelo clave:** usuario único con rol dinámico — la misma persona puede publicar un viaje como conductor un día y reservar un asiento como pasajero al siguiente. No hay cuentas separadas por rol.

## Estructura del monorepo

```
backend/   API REST + Socket.io (Node/Express/Prisma/PostgreSQL)
mobile/    App para conductores y pasajeros (React Native / Expo)
admin/     Panel de administración (Next.js)
docs/      Documentación técnica adicional
```

Cada carpeta tiene su propio `README.md` con instrucciones de instalación y ejecución. Este documento es solo el punto de entrada.

## Arranque rápido (los tres servicios en paralelo)

1. **Backend** — ver [backend/README.md](backend/README.md). Necesitas PostgreSQL corriendo y las migraciones aplicadas. Por defecto sirve en `http://localhost:3000`.
2. **Admin** — ver [admin/README.md](admin/README.md). Corre en `http://localhost:3001` (necesita el backend arriba).
3. **Mobile** — ver [mobile/README.md](mobile/README.md). Corre con Expo Go en un teléfono físico; necesita la IP de red local de tu PC, no `localhost`.

## Estado del proyecto

| Área | Estado |
|---|---|
| Backend (auth, viajes, reservas, vehículos, pagos, calificaciones, chat, tracking en vivo, notificaciones push, admin) | Completo |
| App móvil (ambos roles: buscar/publicar, reservar, pagar, calificar, chat, mapa en vivo, subida de documentos) | Completo |
| Panel admin (usuarios, verificación de documentos, supervisión, dashboard) | Completo |
| Pasarela de pago con proveedor real (tarjeta/transferencia) | No conectada — estructura pluggable lista (`PAYMENT_GATEWAY`), ver [backend/README.md](backend/README.md#pasarela-de-pago) |
| Tests automatizados (backend, mobile, admin) | Completo — 56 backend + 18 mobile + 15 admin |
| Docker / CI | Completo (build local vía `docker compose`; sin despliegue a un hosting específico todavía) |
| Términos de servicio y Política de privacidad | Completo — pantallas en mobile, consentimiento con timestamp (`User.termsAcceptedAt`). **Contenido con datos de entidad placeholder, pendiente de revisión legal antes de publicar en tiendas** (ver [mobile/README.md](mobile/README.md)) |
| Documentación | Completo |

## Pendientes conocidos antes de un lanzamiento real

Fuera del alcance de este repo por ahora (requieren decisiones/cuentas externas, no código):

- Pasarela de pago real (elegir proveedor — PayPhone/Kushki son comunes en Ecuador — y conseguir credenciales)
- Hosting/despliegue de producción y credenciales SMTP reales
- Revisión legal de Términos/Privacidad y completar los datos de la entidad (`mobile/src/legal/content.ts`)
- Build y publicación en las tiendas (falta `eas.json`/EAS Build); solo se ha probado en Android vía Expo Go, iOS sin probar
- Monitoreo de errores en producción (Sentry o similar) — hoy no hay ninguno conectado
- Flujo de reembolso: `IPaymentGateway.refund()` existe pero ningún caso de uso lo invoca todavía

Para más detalle sobre la arquitectura interna y el catálogo de eventos en tiempo real, ver [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md).

## Testing

Cada app tiene su propia suite (ver el README de cada carpeta para detalle): `npm test` en `backend/`, `mobile/` y `admin/`. El workflow de GitHub Actions ([.github/workflows/ci.yml](.github/workflows/ci.yml)) corre las tres en cada push/PR.

## Docker

```bash
docker compose up --build
```

Levanta Postgres + backend (`:3000`) + admin (`:3001`) juntos. La app móvil no se dockeriza (Expo se ejecuta desde tu máquina, ver [mobile/README.md](mobile/README.md)). Ver [docker-compose.yml](docker-compose.yml) para las variables de entorno por defecto — cámbialas para producción.

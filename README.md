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
| Backend (auth, viajes, reservas, vehículos, pagos, calificaciones, chat, tracking en vivo, admin) | Completo |
| App móvil (ambos roles: buscar/publicar, reservar, pagar, calificar, chat) | Completo |
| Panel admin (usuarios, verificación de documentos, supervisión, dashboard) | Completo |
| Documentación | En progreso |

Para más detalle sobre la arquitectura interna y el catálogo de eventos en tiempo real, ver [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md).

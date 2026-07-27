# Arquitectura de VAMOS

Este documento cubre lo que no encaja en el README de un solo servicio: el modelo de datos completo, el catálogo de eventos en tiempo real, el flujo end-to-end de un viaje, y las decisiones de diseño que no son obvias solo leyendo el código.

## Modelo de datos

16 modelos en `backend/prisma/schema.prisma`, agrupados por dominio:

- **Identidad**: `User`, `RefreshToken`, `EmailVerification`, `PasswordReset`
- **Verificación**: `Upload` (cédula, licencia, matrícula, seguro, avatar — con estado `PENDING/APPROVED/REJECTED`), `AuditLog`. El usuario sube sus documentos desde mobile (`POST /uploads/document/:type`, ver `DocumentsScreen`) y consulta su propio estado con `GET /uploads/me`; un admin los aprueba/rechaza desde `/verificaciones` — aprobar `DRIVER_LICENSE` activa `User.driverVerified` automáticamente.
- **Vehículos**: `Vehicle` (uno activo por usuario; registrarlo activa `canDrive`)
- **Viajes**: `Trip`, `TripConfig` (preferencias: mascotas, fumar, A/C...), `TripStop` (paradas ordenadas, permite reservar por tramo), `TripHistory` (bitácora de eventos del viaje)
- **Reservas y dinero**: `Booking`, `Cancellation`, `Payment`
- **Confianza**: `Rating` (mutua — `@@unique([bookingId, raterId])`, no `@unique(bookingId)`, para permitir hasta 2 por reserva)
- **Chat**: `Message`

### Por qué Rating no es 1-a-1 con Booking

La primera versión del schema tenía `bookingId @unique` en `Rating`, lo que solo permitía **una** calificación por reserva — pero el modelo de negocio es calificación mutua (conductor↔pasajero). Se cambió a una unique compuesta `(bookingId, raterId)`: cada parte puede calificar una vez, sin que una bloquee a la otra.

## Modelo económico

El conductor fija el precio por asiento al publicar el viaje. La plataforma cobra una comisión porcentual configurable (`PLATFORM_COMMISSION`, 10% por defecto) sobre el total pagado por el pasajero.

- Reservas por tramo (no todo el viaje): el precio se prorratea por segmentos entre paradas, o usa un precio explícito por parada si el conductor lo definió (`TripStop.precioDesdeOrigen`).
- El pago se genera automáticamente en estado `PENDIENTE` cuando el conductor marca el viaje como `FINALIZADO` (una fila `Payment` por cada reserva `ACCEPTED` en ese momento).
- Por defecto el método es efectivo: el conductor confirma manualmente que lo recibió (`POST /payments/:id/confirm`). Tarjeta/transferencia están modeladas (`PaymentMethod`) y tienen un punto de extensión real (`POST /payments/:id/charge`), pero sin una pasarela conectada todavía (ver abajo).

### Pasarela de pago intercambiable (`PAYMENT_GATEWAY`)

Mismo patrón que `MAP_PROVIDER`: `infrastructure/payments/IPaymentGateway.js` define la interfaz (`charge`, `refund`), `payment-gateway.factory.js` resuelve la instancia activa según `PAYMENT_GATEWAY` (singleton, con `set()`/`reset()` para tests), y `providers/manual.provider.js` es la única implementación por ahora: en vez de simular un cobro exitoso, `charge()` lanza un `AppError(501)` explicando que no hay proveedor real conectado. Esto mantiene el comportamiento actual (efectivo + confirmación manual) intacto mientras deja el punto de extensión listo — conectar PayPhone/Kushki/Stripe es agregar un provider nuevo y una variable de entorno, sin tocar `application/use-cases/payments/charge-payment.js` ni las rutas.

## Catálogo de eventos Socket.io

El cliente se conecta con `io(url, { auth: { token: accessToken } })` — mismo JWT que la API REST. El servidor valida el token en el handshake y une el socket a una room `user:<id>`.

| Evento | Dirección | Cuándo se emite |
|---|---|---|
| `booking:created` | servidor → conductor | Un pasajero solicita una reserva |
| `booking:accepted` | servidor → pasajero | El conductor acepta la reserva |
| `booking:rejected` | servidor → pasajero | El conductor rechaza la reserva |
| `booking:cancelled` | servidor → la otra parte | Conductor o pasajero cancela la reserva |
| `trip:started` | servidor → pasajeros aceptados | El viaje pasa a `EN_CURSO` |
| `trip:finalized` | servidor → cada pasajero | El viaje pasa a `FINALIZADO` (incluye el `paymentId` recién creado) |
| `trip:cancelled` | servidor → conductor + pasajeros afectados | El conductor (o un admin) cancela el viaje |
| `payment:confirmed` | servidor → pasajero | El conductor confirma el pago recibido |
| `payment:rejected` | servidor → pasajero | El conductor marca el pago como fallido |
| `chat:send` | cliente → servidor | Enviar un mensaje (con ack: el emisor recibe el mensaje persistido como respuesta) |
| `chat:message` | servidor → destinatario | Push de un mensaje nuevo (el emisor NO se lo recibe a sí mismo por este evento, ya le llegó por el ack) |
| `trip:location` | cliente → servidor → pasajeros aceptados | El conductor transmite su posición mientras el viaje está `EN_CURSO`. No se persiste — solo retransmisión en vivo |

Todos los eventos que requieren estado (`chat:send`, `trip:location`) devuelven un ack `{ success, data? , message? }` para que el cliente sepa si la acción se aplicó.

### Notificaciones push (Expo Push API)

`infrastructure/realtime/socket.service.js` es el único punto por el que pasan todos los eventos de dominio (`emitToUser`/`emitToUsers`), así que ahí mismo se enganchó el envío de push — ningún caso de uso individual sabe que existen las notificaciones push. Cuando se emite un evento:

1. Se emite por Socket.io a la room `user:<id>` (si el socket está conectado).
2. En paralelo, `infrastructure/notifications/push.service.js` busca si ese usuario tiene un `pushToken` guardado (`User.pushToken`, seteado vía `POST /auth/push-token`) y, si lo tiene, envía un push a la Expo Push API con un título/cuerpo específico del evento.

Ambos canales son independientes — el push no depende de que el socket esté conectado, así que el usuario se entera aunque tenga la app cerrada. Si el envío del push falla (sin conexión, token inválido), el error se traga y se loguea; nunca rompe el flujo principal del caso de uso.

### Mapa en vivo (mobile)

El backend solo retransmite `trip:location`, sin persistir nada (ver tabla de eventos arriba). El cliente móvil dibuja esa posición sobre Leaflet + tiles de OpenStreetMap dentro de un `WebView` (`mobile/src/components/LeafletMap.tsx`) — se eligió esto en vez de `react-native-maps` porque no requiere un config plugin nativo ni un dev build de Expo, y reutiliza el mismo proveedor (OSM) que ya usa el backend por defecto. El conductor obtiene su posición con `expo-location` (`watchPositionAsync`) y la emite por el socket; los pasajeros la reciben ya filtrada por el servidor (solo quienes tienen reserva `ACCEPTED`).

## Flujo completo de un viaje

```
Conductor                                  Pasajero
─────────                                  ────────
Registra vehículo (canDrive=true)
Publica viaje (PUBLICADO)
                                            Busca viajes
                                            Reserva un tramo → booking PENDING
Ve la solicitud (booking:created)
Acepta → booking ACCEPTED                  (booking:accepted)
Inicia viaje → EN_CURSO                    (trip:started)
      ←──────── chat en vivo ────────→
      ←──── tracking de ubicación ────
Finaliza viaje → FINALIZADO                (trip:finalized)
  → booking pasa a COMPLETED
  → se crea Payment PENDIENTE
Confirma pago recibido → PAGADO            (payment:confirmed)
Califica al pasajero                       Califica al conductor
```

## Decisiones de diseño (y por qué)

- **Usuario único, rol dinámico**: no hay tabla ni flag "soy conductor" vs "soy pasajero" — `canDrive`/`vehicleRegistered`/`driverVerified` son flags independientes en `User`, y cualquier viaje/reserva se autoriza comparando IDs (`trip.driverId === userId`), no un rol fijo.
- **Comisión de plataforma en `Booking`, no en `Payment`**: `Payment` solo registra el monto total y su estado de cobro; el desglose (`comisionPlataforma`, `montoNeto`) vive en `Booking` porque se calcula al momento de reservar, antes de que exista ningún pago.
- **Sin refresco automático de sesión en el panel admin**: los Server Components de Next.js no pueden escribir cookies durante el render, así que un refresh-token silencioso requeriría mover toda lectura de datos a Route Handlers. Para un panel de uso interno, se prefirió la simplicidad: la sesión dura 15 min y luego pide login de nuevo.
- **OpenStreetMap por defecto en vez de Google Maps**: cero costo y cero configuración para desarrollo; Google Maps es un `MAP_PROVIDER` intercambiable vía variable de entorno para quien quiera geocodificación/rutas de mayor calidad en producción.
- **`GET /trips/:id/passengers` agrupa por estado, incluyendo `completados`**: se agregó tarde (faltaba) porque sin ese grupo el conductor no tenía forma de ver a qué pasajeros calificar tras finalizar el viaje.
- **`GET /auth/me` devuelve el perfil completo, no el payload del JWT**: la primera versión solo reenviaba `{id, role, status}` (lo que trae el token) — insuficiente para restaurar sesión en el móvil, que necesita nombre, email, `canDrive`, etc.
- **Publicar un viaje exige `driverVerified`, no solo `vehicleRegistered`**: originalmente solo se exigía tener un vehículo registrado. Se agregó el chequeo de `driverVerified` (que se activa cuando un admin aprueba la licencia de conducir subida) porque sin él cualquier cuenta podía empezar a transportar pasajeros sin que nadie hubiera verificado su identidad — inaceptable para un modelo de confianza entre desconocidos en viajes largos.
- **Consentimiento de términos con timestamp (`User.termsAcceptedAt`)**: el registro exige `acceptTerms: true` (validado en `auth.validator.js`); se guarda la fecha exacta de aceptación como evidencia de consentimiento, no solo un booleano. La app móvil bloquea el botón "Registrarme" hasta que el usuario marca el checkbox.

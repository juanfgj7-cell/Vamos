# VAMOS — App móvil

React Native + Expo. Una sola app para ambos roles (conductor y pasajero) — el rol no es una elección al registrarse, es dinámico según lo que el usuario haga (`canDrive`, `vehicleRegistered`).

## Requisitos

- Node.js 18+
- Backend corriendo (ver [../backend/README.md](../backend/README.md))
- Un teléfono Android con la app **Expo Go** instalada, en la **misma red WiFi** que tu PC

No hace falta Android Studio ni un emulador — el flujo recomendado es probar en un dispositivo físico real.

## ⚠️ Compatibilidad de versión de Expo Go

Este proyecto está fijado a **Expo SDK 54**. La app Expo Go de las tiendas solo soporta *una* versión de SDK a la vez (generalmente la más reciente), y no siempre coincide con la última versión de Expo publicada en npm. Si al escanear/conectar te sale **"Project is incompatible with this version of Expo Go"**:

1. Revisa qué SDK soporta tu Expo Go instalada (aparece en la pantalla principal de la app, algo como "SDK 54").
2. Si no coincide con la versión de `expo` en `package.json`, hay que alinear el proyecto a esa versión:
   ```bash
   npm install expo@^<version-de-tu-Expo-Go>
   npx expo install --fix
   ```
3. Repite hasta que coincidan. No hay forma de forzar a Expo Go a soportar un SDK que no trae instalado.

## Configuración

```bash
npm install
cp .env.example .env
```

Edita `.env` con la **IP de red local de tu PC** (no `localhost` — en un teléfono físico, `localhost` apunta al propio teléfono):

```
EXPO_PUBLIC_API_URL=http://192.168.X.X:3000/api/v1
EXPO_PUBLIC_SOCKET_URL=http://192.168.X.X:3000
```

Para saber tu IP: `ipconfig` (Windows, busca "Dirección IPv4" del adaptador conectado a tu WiFi/red).

## Ejecutar

```bash
npm start
```

Esto levanta el bundler de Expo. En la terminal aparece un código QR y una URL `exp://IP:8081`. En Expo Go:

- Escanea el QR, **o**
- Usa "Enter URL manually" y escribe la URL `exp://...` a mano

Asegúrate de que el firewall de Windows permita la conexión entrante cuando lo pida (si no, el teléfono no podrá alcanzar el bundler ni el backend).

## Estructura

```
src/
  api/          Cliente axios (con interceptor de refresh token) + un módulo por recurso (auth, trips, bookings, vehicles, payments, ratings, messages, uploads)
  components/    LeafletMap — mapa OpenStreetMap vía WebView, reutilizado en tracking en vivo
  context/       AuthContext — sesión, login/registro/logout, conecta/desconecta el socket, registra el push token
  legal/         Contenido de Términos y Política de privacidad (content.ts — único punto de edición)
  navigation/    Stacks por pestaña (Buscar, Mis viajes, Pagos, Perfil) + pantallas compartidas entre stacks (TripDetail, TripMap, Rating, Chat, CancelBooking)
  realtime/      Cliente de Socket.io, hooks useDomainEvent(s) para suscribirse a eventos de dominio, y push.ts (registro de notificaciones)
  screens/       Pantallas agrupadas por dominio (incluye documents/DocumentsScreen para verificación de conductor)
  types/         Tipos TypeScript que reflejan exactamente la forma de las respuestas del backend
```

## Funcionalidad en tiempo real

- **Notificaciones in-app y push**: `AuthContext` se suscribe a todos los eventos de dominio (`booking:*`, `trip:*`, `payment:*`) mientras hay sesión activa y muestra un `Alert` cuando llegan con la app abierta. Además, al iniciar sesión se registra un Expo push token (`realtime/push.ts`) para recibir notificaciones aunque la app esté cerrada — pide permiso de notificaciones la primera vez.
- **Mapa en vivo**: en un viaje `EN_CURSO`, "Ver mapa en vivo" abre `TripMapScreen`. El conductor transmite su GPS (`expo-location`) por Socket.io; los pasajeros con reserva aceptada ven su posición actualizarse en el mapa (Leaflet + OpenStreetMap dentro de un WebView, sin necesitar un dev build nativo).
- **Verificación de documentos**: desde Perfil → "Verificar documentos" (`DocumentsScreen`) se sube foto de cédula, licencia, matrícula y SOAT con la cámara o la galería (`expo-image-picker`); un admin los revisa desde el panel y aprobar la licencia activa `driverVerified` — **requisito obligatorio** para poder publicar viajes (el backend lo rechaza si no está verificado).
- **Términos y Política de privacidad**: pantallas nativas (`screens/legal/`, contenido en `src/legal/content.ts`) enlazadas desde Registro (checkbox obligatorio que bloquea el botón "Registrarme" hasta aceptarlos) y desde Perfil (para revisarlos en cualquier momento). El contenido tiene datos de la entidad como placeholder (`LEGAL_INFO` en `content.ts`) — **actualízalos cuando VAMOS se constituya formalmente, y haz que un abogado revise el texto antes de publicar en las tiendas**.

## Testing

```bash
npm run typecheck   # tsc --noEmit
npm test             # Jest + @testing-library/react-native (jest-expo preset)
```

## Notas

- Los tokens se guardan en `expo-secure-store` (almacenamiento cifrado del dispositivo), no en texto plano.
- El socket se conecta automáticamente al iniciar sesión/restaurar sesión, y se desconecta al cerrar sesión.
- No se ha probado en iOS ni en web — el proyecto se desarrolló y verificó exclusivamente en Android vía Expo Go.
- Las notificaciones push remotas de Android **no funcionan dentro de Expo Go** desde el SDK 53 (limitación de Expo, no de este proyecto) — para probarlas hace falta un [development build](https://docs.expo.dev/develop/development-builds/introduction/). En Expo Go verás una advertencia en consola y el registro de token simplemente no hará nada; el resto de la app funciona normal.

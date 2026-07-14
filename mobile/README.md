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
  api/          Cliente axios (con interceptor de refresh token) + un módulo por recurso (auth, trips, bookings, vehicles, payments, ratings, messages)
  context/       AuthContext — sesión, login/registro/logout, conecta/desconecta el socket
  navigation/    Stacks por pestaña (Buscar, Mis viajes, Pagos, Perfil) + pantallas compartidas entre stacks (TripDetail, Rating, Chat, CancelBooking)
  realtime/      Cliente de Socket.io, autenticado con el mismo JWT que la API REST
  screens/       Pantallas agrupadas por dominio
  types/         Tipos TypeScript que reflejan exactamente la forma de las respuestas del backend
```

## Notas

- Los tokens se guardan en `expo-secure-store` (almacenamiento cifrado del dispositivo), no en texto plano.
- El socket se conecta automáticamente al iniciar sesión/restaurar sesión, y se desconecta al cerrar sesión.
- No se ha probado en iOS ni en web — el proyecto se desarrolló y verificó exclusivamente en Android vía Expo Go.

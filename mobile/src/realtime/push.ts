import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { authApi } from '../api/auth.api';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// Pide permiso, obtiene el Expo push token del dispositivo y lo registra en el backend.
// Falla en silencio en simulador/emulador (Expo no emite push token ahí) o si el usuario
// niega el permiso — no debe bloquear el login/registro.
export const registerForPushNotifications = async (): Promise<void> => {
  try {
    if (!Device.isDevice) return;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }

    const existing = await Notifications.getPermissionsAsync();
    let status = existing.status;
    if (status !== 'granted') {
      const requested = await Notifications.requestPermissionsAsync();
      status = requested.status;
    }
    if (status !== 'granted') return;

    const { data: expoPushToken } = await Notifications.getExpoPushTokenAsync();
    await authApi.savePushToken(expoPushToken);
  } catch (err) {
    console.warn('[Push] No se pudo registrar el token de notificaciones:', err);
  }
};

// Se llama al cerrar sesión para que el dispositivo deje de recibir notificaciones de esa cuenta.
export const unregisterPushNotifications = async (): Promise<void> => {
  try {
    await authApi.savePushToken(null);
  } catch {
    // Sin conexión o sesión ya inválida — no es crítico, el token expira solo del lado del backend.
  }
};

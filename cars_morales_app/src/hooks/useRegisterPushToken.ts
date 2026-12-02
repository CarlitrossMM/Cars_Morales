import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Colors } from '../theme';

export function useRegisterPushToken() {
  const { user } = useAuth();
  const registeredTokenRef = useRef<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    async function registerToken() {
      if (!user?.id) {
        registeredTokenRef.current = null;
        return;
      }

      try {
        // 1. await setNotificationChannelAsync ANTES de requestPermissionsAsync en Android
        // No establecer sound: 'default' porque busca un recurso nativo personalizado llamado "default".
        if (Platform.OS === 'android') {
          await Notifications.setNotificationChannelAsync('cars_morales_status', {
            name: 'Estado de Vehículo',
            importance: Notifications.AndroidImportance.HIGH,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: Colors.gold,
          });
        }

        // 2. Solicitar permisos de notificación
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;

        if (existingStatus !== 'granted') {
          const { status } = await Notifications.requestPermissionsAsync();
          finalStatus = status;
        }

        if (finalStatus !== 'granted') {
          console.warn('[useRegisterPushToken] Permiso de notificaciones push no concedido');
          return;
        }

        // 3. Obtener token nativo del dispositivo (FCM)
        const devicePushToken = await Notifications.getDevicePushTokenAsync();
        const token = devicePushToken.data;

        if (!token || isCancelled) return;

        // Evitar registrar repetidamente si ya está sincronizado
        if (registeredTokenRef.current === token) return;

        // 4. PUT /api/users/{id}/fcm-token
        await api.put(`/users/${user.id}/fcm-token`, { fcmToken: token });
        registeredTokenRef.current = token;
        console.log('[useRegisterPushToken] FCM token registrado con éxito para usuario', user.id);
      } catch (error) {
        console.warn('[useRegisterPushToken] Error registrando push token en backend:', error);
      }
    }

    registerToken();

    return () => {
      isCancelled = true;
    };
  }, [user?.id]);
}

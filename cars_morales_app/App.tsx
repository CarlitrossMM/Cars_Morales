import React, { useEffect } from 'react';
import { StatusBar, Platform, AppState } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthProvider } from './src/context/AuthContext';
import { RootNavigator } from './src/navigation/RootNavigator';
import { Colors } from './src/theme';
import { navigationRef } from './src/navigation/navigationRef';
import { NOTIFICATIONS_STORAGE_KEY, StoredNotification } from './src/screens/NotificationsScreen';
import { processSyncQueue, startOfflineSyncWatcher } from './src/services/offlineSyncService';

// 1. Configurar manejador en primer plano con tipos actuales de expo-notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function App() {
  useEffect(() => {
    // 2. Crear canal Android al montar la app (sin sound: 'default' para usar sonido nativo del sistema)
    if (Platform.OS === 'android') {
      Notifications.setNotificationChannelAsync('cars_morales_status', {
        name: 'Estado de Vehículo',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: Colors.gold,
      }).catch((err) => console.warn('Error configurando canal Android:', err));
    }

    // 2b. Iniciar observador de sincronización offline automático (NetInfo + AppState)
    const stopWatcher = startOfflineSyncWatcher();
    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        processSyncQueue().catch(() => {});
      }
    });

    // 3. Listener al recibir notificación (guardar en historial AsyncStorage)
    const receivedSubscription = Notifications.addNotificationReceivedListener(async (notification) => {
      try {
        const title = notification.request.content.title || 'Aviso Cars Morales';
        const body = notification.request.content.body || '';
        const data = notification.request.content.data;

        const newEntry: StoredNotification = {
          id: notification.request.identifier || String(Date.now()),
          title,
          body,
          timestamp: Date.now(),
          data,
        };

        const existingRaw = await AsyncStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
        let list: StoredNotification[] = existingRaw ? JSON.parse(existingRaw) : [];
        list = [newEntry, ...list.slice(0, 49)];
        await AsyncStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(list));
      } catch (e) {
        console.warn('Error guardando push recibido:', e);
      }
    });

    // 4. Listener al tocar la notificación (navegar con navigationRef)
    const responseSubscription = Notifications.addNotificationResponseReceivedListener((response) => {
      try {
        const data = response.notification.request.content.data;
        if (!navigationRef.isReady()) return;

        if (data?.type === 'EMERGENCY') {
          navigationRef.navigate('AlertsTab');
        } else if (
          data?.type === 'VEHICLE_STATUS' ||
          data?.type === 'ADMIN_VALIDATION_REQUIRED' ||
          data?.vehicleId
        ) {
          const vehicleId = data.vehicleId;
          try {
            navigationRef.navigate('VehiclesTab', {
              screen: 'VehicleDetail',
              params: { vehicleId },
            });
          } catch {
            navigationRef.navigate('ClientVehiclesTab');
          }
        }
      } catch (e) {
        console.warn('Error navegando desde push response:', e);
      }
    });

    return () => {
      stopWatcher();
      appStateSub.remove();
      receivedSubscription.remove();
      responseSubscription.remove();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1, backgroundColor: Colors.bgBody }}>
        <StatusBar barStyle="light-content" backgroundColor={Colors.bgSurface} />
        <AuthProvider>
          <RootNavigator />
        </AuthProvider>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

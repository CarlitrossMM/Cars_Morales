import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Fonts, Radius, Spacing, Shadows } from '../theme';
import { useAuth } from '../context/AuthContext';
import { fetchVehiclesByUserId } from '../services/vehicleService';
import { isReadyForDelivery } from '../constants/repairStatus';

export interface StoredNotification {
  id: string;
  title: string;
  body: string;
  timestamp: number;
  data?: any;
  isReadyAlert?: boolean;
}

export const NOTIFICATIONS_STORAGE_KEY = '@cars_morales_notifications';
const FIREBASE_RTDB_URL = 'https://carsmorales-d60f3-default-rtdb.firebaseio.com';

export default function NotificationsScreen() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<StoredNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadNotifications = useCallback(async () => {
    try {
      // 1. Cargar avisos locales guardados en AsyncStorage
      const raw = await AsyncStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
      const localList: StoredNotification[] = raw && Array.isArray(JSON.parse(raw)) ? JSON.parse(raw) : [];

      const mergedMap = new Map<string, StoredNotification>();
      const coveredReadyVehicleIds = new Set<string>();

      for (const item of localList) {
        mergedMap.set(item.id, item);
        if (item.data?.vehicleId && (item.data?.status === 'READY' || item.data?.status === 'Listo')) {
          coveredReadyVehicleIds.add(String(item.data.vehicleId));
        }
      }

      if (user?.id) {
        // 2. Consultar Firebase RTDB (wearable_notifications/{userId})
        try {
          const rtdbRes = await axios.get(
            `${FIREBASE_RTDB_URL}/wearable_notifications/${user.id}.json`,
            { timeout: 6000 }
          );
          const rtdbData = rtdbRes.data;
          if (rtdbData && typeof rtdbData === 'object') {
            Object.entries(rtdbData).forEach(([key, val]: [string, any]) => {
              if (!val) return;
              const vId = val.vehicleId ? String(val.vehicleId) : '';
              if (vId) coveredReadyVehicleIds.add(vId);

              mergedMap.set(`rtdb_${key}`, {
                id: `rtdb_${key}`,
                title: val.title || '¡Vehículo Listo!',
                body:
                  val.message ||
                  `Tu ${val.vehicleModel || 'vehículo'} (${val.plates || ''}) ya está listo para recoger.`,
                timestamp: Number(val.timestamp) || Date.now(),
                isReadyAlert: true,
                data: {
                  type: 'VEHICLE_STATUS',
                  status: val.status || 'Listo',
                  vehicleId: val.vehicleId,
                },
              });
            });
          }
        } catch {
          // Si falla RTDB, continuamos con el backend
        }

        // 3. Consultar vehículos del usuario en la API (respaldo directo desde PostgreSQL)
        try {
          const vehicles = await fetchVehiclesByUserId(user.id);
          for (const v of vehicles) {
            if (isReadyForDelivery(v.repairStatus) && !coveredReadyVehicleIds.has(String(v.id))) {
              mergedMap.set(`ready_vehicle_${v.id}`, {
                id: `ready_vehicle_${v.id}`,
                title: '¡Tu vehículo está listo!',
                body: `Tu ${v.model} con placas ${v.plate} ya fue validado y está listo para recoger en Cars Morales.`,
                timestamp: v.approvedAt ? new Date(v.approvedAt).getTime() : Date.now(),
                isReadyAlert: true,
                data: {
                  type: 'VEHICLE_STATUS',
                  status: v.repairStatus,
                  vehicleId: v.id,
                },
              });
            }
          }
        } catch {
          // Si está offline, mantenemos avisos locales
        }
      }

      const sorted = Array.from(mergedMap.values()).sort((a, b) => b.timestamp - a.timestamp);
      setNotifications(sorted);
    } catch (e) {
      console.warn('Error al cargar notificaciones:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      loadNotifications();
    }, [loadNotifications])
  );

  const handleClear = async () => {
    try {
      await AsyncStorage.removeItem(NOTIFICATIONS_STORAGE_KEY);
      // Mantener los avisos vivos desde Firebase/BD al limpiar historial local
      await loadNotifications();
    } catch (e) {
      console.warn('Error al limpiar notificaciones:', e);
    }
  };

  const renderItem = ({ item }: { item: StoredNotification }) => {
    const formattedDate = new Date(item.timestamp).toLocaleString([], {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

    const isReady =
      item.isReadyAlert ||
      item.data?.status === 'READY' ||
      item.data?.status === 'Listo' ||
      item.title.toLowerCase().includes('listo');

    return (
      <View style={[styles.card, isReady && styles.cardReady]}>
        <View style={styles.cardHeader}>
          <View style={styles.titleRow}>
            <Ionicons
              name={isReady ? 'checkmark-circle' : 'notifications'}
              size={18}
              color={isReady ? Colors.success : Colors.gold}
              style={{ marginRight: 6 }}
            />
            <Text style={[styles.titleText, isReady && { color: Colors.success }]}>
              {item.title}
            </Text>
          </View>
          <Text style={styles.timeText}>{formattedDate}</Text>
        </View>
        <Text style={styles.bodyText}>{item.body}</Text>
      </View>
    );
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.gold} />
        <Text style={styles.loadingText}>Consultando avisos…</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {notifications.length > 0 && (
        <View style={styles.headerRow}>
          <Text style={styles.headerCount}>{notifications.length} avisos</Text>
          <TouchableOpacity onPress={handleClear}>
            <Text style={styles.clearText}>Actualizar / Limpiar locales</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={
          notifications.length === 0 ? styles.emptyContainer : styles.listContent
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadNotifications();
            }}
            tintColor={Colors.gold}
            colors={[Colors.gold]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="notifications-outline" size={56} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>Bandeja de avisos vacía</Text>
            <Text style={styles.emptySubtitle}>
              Aquí verás cuando tu vehículo esté listo para recoger y las notificaciones del taller.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgBody,
  },
  center: {
    flex: 1,
    backgroundColor: Colors.bgBody,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: Colors.textMuted,
    marginTop: Spacing.md,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.regular,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  headerCount: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.regular,
  },
  clearText: {
    color: Colors.gold,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.medium,
  },
  listContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing['3xl'],
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  emptyBox: {
    alignItems: 'center',
    maxWidth: 280,
  },
  emptyTitle: {
    color: Colors.textWhite,
    fontSize: FontSize.lg,
    fontFamily: Fonts.outfit.bold,
    marginTop: Spacing.md,
    textAlign: 'center',
  },
  emptySubtitle: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.regular,
    textAlign: 'center',
    marginTop: Spacing.xs,
    lineHeight: 20,
  },
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    ...Shadows.card,
  },
  cardReady: {
    borderColor: Colors.success,
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: Spacing.sm,
  },
  titleText: {
    color: Colors.textWhite,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.semiBold,
  },
  timeText: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.regular,
  },
  bodyText: {
    color: Colors.textLight,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.regular,
    lineHeight: 20,
  },
});

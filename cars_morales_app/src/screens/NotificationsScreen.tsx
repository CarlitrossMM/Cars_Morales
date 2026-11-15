import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Fonts, Radius, Spacing, Shadows } from '../theme';

export interface StoredNotification {
  id: string;
  title: string;
  body: string;
  timestamp: number;
  data?: any;
}

export const NOTIFICATIONS_STORAGE_KEY = '@cars_morales_notifications';

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState<StoredNotification[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadNotifications = async () => {
    try {
      const raw = await AsyncStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setNotifications(parsed);
        }
      }
    } catch (e) {
      console.warn('Error al cargar notificaciones:', e);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleClear = async () => {
    try {
      await AsyncStorage.removeItem(NOTIFICATIONS_STORAGE_KEY);
      setNotifications([]);
    } catch (e) {
      console.warn('Error al limpiar notificaciones:', e);
    }
  };

  const renderItem = ({ item }: { item: StoredNotification }) => {
    const formattedDate = new Date(item.timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.titleRow}>
            <Ionicons name="notifications" size={16} color={Colors.gold} style={{ marginRight: 6 }} />
            <Text style={styles.titleText}>{item.title}</Text>
          </View>
          <Text style={styles.timeText}>{formattedDate}</Text>
        </View>
        <Text style={styles.bodyText}>{item.body}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {notifications.length > 0 && (
        <View style={styles.headerRow}>
          <Text style={styles.headerCount}>{notifications.length} avisos recibidos</Text>
          <TouchableOpacity onPress={handleClear}>
            <Text style={styles.clearText}>Limpiar historial</Text>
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
              Aquí se mostrarán las notificaciones push de cambios de estado y avisos importantes.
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
    justifyContent: 'center',
  },
  emptyTitle: {
    color: Colors.textLight,
    fontSize: FontSize.base,
    fontFamily: Fonts.outfit.bold,
    marginTop: Spacing.md,
  },
  emptySubtitle: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.regular,
    textAlign: 'center',
    marginTop: Spacing.xs,
    maxWidth: 280,
    lineHeight: 18,
  },
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.card,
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
    marginLeft: Spacing.sm,
  },
  bodyText: {
    color: Colors.textLight,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.regular,
    lineHeight: 18,
  },
});

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Fonts, Radius, Spacing } from '../theme';
import {
  OfflineSyncItem,
  processSyncQueue,
  subscribeOfflineSync,
} from '../services/offlineSyncService';

interface Props {
  vehicleId?: number | string;
  onSynced?: () => void;
}

export const OfflineSyncBanner: React.FC<Props> = ({ vehicleId, onSynced }) => {
  const [isOnline, setIsOnline] = useState(true);
  const [queue, setQueue] = useState<OfflineSyncItem[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    return subscribeOfflineSync((state) => {
      setIsOnline(state.isOnline);
      setQueue(state.queue);
      setIsSyncing(state.isSyncing);
    });
  }, []);

  const relevantItems = vehicleId
    ? queue.filter((i) => String(i.vehicleId) === String(vehicleId))
    : queue;

  if (isOnline && relevantItems.length === 0) {
    return null;
  }

  const handleManualSync = async () => {
    const res = await processSyncQueue();
    if (res.synced > 0 && onSynced) {
      onSynced();
    }
  };

  return (
    <View style={[styles.banner, !isOnline ? styles.bannerOffline : styles.bannerPending]}>
      <Ionicons
        name={!isOnline ? 'cloud-offline-outline' : 'sync-outline'}
        size={18}
        color={!isOnline ? Colors.danger : Colors.goldLight}
        style={{ marginRight: 8 }}
      />
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>
          {!isOnline
            ? 'Sin conexión a internet (Modo Offline)'
            : isSyncing
            ? 'Sincronizando cambios pendientes...'
            : 'Pendiente de sincronizar'}
        </Text>
        {relevantItems.length > 0 && (
          <Text style={styles.subtitle}>
            Pendiente de sincronizar ({relevantItems.length}{' '}
            {relevantItems.length === 1 ? 'cambio local' : 'cambios locales'})
          </Text>
        )}
      </View>
      {isOnline && relevantItems.length > 0 && (
        <TouchableOpacity
          style={styles.syncBtn}
          onPress={handleManualSync}
          disabled={isSyncing}
          activeOpacity={0.8}
        >
          {isSyncing ? (
            <ActivityIndicator size="small" color={Colors.bgSection} />
          ) : (
            <Text style={styles.syncBtnText}>Sincronizar</Text>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
    borderWidth: 1,
  },
  bannerOffline: {
    backgroundColor: 'rgba(239, 68, 68, 0.14)',
    borderColor: 'rgba(239, 68, 68, 0.45)',
  },
  bannerPending: {
    backgroundColor: 'rgba(212, 160, 23, 0.14)',
    borderColor: 'rgba(212, 160, 23, 0.45)',
  },
  title: {
    color: Colors.textWhite,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.semiBold,
  },
  subtitle: {
    color: Colors.goldLight,
    fontSize: 11,
    fontFamily: Fonts.inter.regular,
    marginTop: 2,
  },
  syncBtn: {
    backgroundColor: Colors.gold,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radius.sm,
    marginLeft: Spacing.sm,
  },
  syncBtnText: {
    color: Colors.bgSection,
    fontSize: 11,
    fontFamily: Fonts.outfit.bold,
  },
});

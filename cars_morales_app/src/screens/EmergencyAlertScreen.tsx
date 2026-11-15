import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Fonts, Radius, Spacing, Shadows } from '../theme';
import { emergencyService, EmergencyRecord } from '../services/emergencyService';

export default function EmergencyAlertScreen() {
  const [emergencies, setEmergencies] = useState<EmergencyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadEmergencies = useCallback(async () => {
    setErrorMessage(null);
    try {
      const data = await emergencyService.getEmergencies();
      setEmergencies(data);
    } catch (err) {
      setErrorMessage('No se pudieron consultar las alertas de auxilio.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadEmergencies();
  }, [loadEmergencies]);

  const onRefresh = () => {
    setRefreshing(true);
    loadEmergencies();
  };

  const openInMaps = (url?: string, lat?: number, lng?: number) => {
    const targetUrl = url || (lat && lng ? `https://maps.google.com/?q=${lat},${lng}` : null);
    if (targetUrl) {
      Linking.openURL(targetUrl);
    }
  };

  const renderItem = ({ item }: { item: EmergencyRecord }) => {
    const clientName = item.user?.name || (item as any).userName || 'Cliente';
    const formattedDate = item.timestamp
      ? new Date(item.timestamp).toLocaleString()
      : 'Reciente';

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.alertBadge}>
            <Ionicons name="warning" size={14} color={Colors.danger} style={{ marginRight: 4 }} />
            <Text style={styles.alertBadgeText}>{item.status || 'RECIBIDO'}</Text>
          </View>
          <Text style={styles.dateText}>{formattedDate}</Text>
        </View>

        <Text style={styles.clientName}>{clientName}</Text>
        <Text style={styles.serviceText}>
          {item.serviceType === 'EMERGENCIA_ASISTENCIA_VIAL'
            ? 'Auxilio Vial en Carretera / Ciudad'
            : item.serviceType}
        </Text>

        <View style={styles.coordsBox}>
          <Ionicons name="location-outline" size={16} color={Colors.textMuted} style={{ marginRight: 6 }} />
          <Text style={styles.coordsText}>
            {item.latitude.toFixed(6)}, {item.longitude.toFixed(6)}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.btnMaps}
          onPress={() => openInMaps(item.mapsUrl, item.latitude, item.longitude)}
          activeOpacity={0.85}
        >
          <Ionicons name="map" size={16} color={Colors.bgSection} style={{ marginRight: 6 }} />
          <Text style={styles.btnMapsText}>ABRIR EN GOOGLE MAPS</Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.danger} />
        <Text style={styles.loadingText}>Cargando alertas de auxilio…</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {errorMessage && (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle-outline" size={16} color={Colors.danger} style={{ marginRight: 6 }} />
          <Text style={styles.errorBannerText}>{errorMessage}</Text>
        </View>
      )}

      <FlatList
        data={emergencies}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={
          emergencies.length === 0 ? styles.emptyScroll : styles.listContent
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.danger}
            colors={[Colors.danger]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="shield-checkmark-outline" size={64} color={Colors.success} />
            <Text style={styles.emptyTitle}>Sin alertas activas</Text>
            <Text style={styles.emptySubtitle}>
              No hay solicitudes de auxilio vial pendientes en este momento.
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
  listContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing['3xl'],
  },
  emptyScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  centerContainer: {
    flex: 1,
    backgroundColor: Colors.bgBody,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: Colors.textLight,
    marginTop: Spacing.md,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.regular,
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  alertBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1,
    borderColor: Colors.danger,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  alertBadgeText: {
    color: Colors.danger,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.semiBold,
  },
  dateText: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.regular,
  },
  clientName: {
    color: Colors.textWhite,
    fontSize: FontSize.base,
    fontFamily: Fonts.inter.semiBold,
    marginTop: Spacing.xs,
  },
  serviceText: {
    color: Colors.goldLight,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.regular,
    marginTop: 2,
  },
  coordsBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgElevated,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    marginVertical: Spacing.md,
  },
  coordsText: {
    color: Colors.textLight,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.regular,
  },
  btnMaps: {
    backgroundColor: Colors.gold,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    ...Shadows.gold,
  },
  btnMapsText: {
    color: Colors.bgSection,
    fontSize: FontSize.xs,
    fontFamily: Fonts.outfit.bold,
    letterSpacing: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    color: Colors.textLight,
    fontSize: FontSize.lg,
    fontFamily: Fonts.outfit.bold,
    marginTop: Spacing.md,
  },
  emptySubtitle: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.regular,
    textAlign: 'center',
    marginTop: Spacing.xs,
    maxWidth: 280,
    lineHeight: 20,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    padding: Spacing.sm,
    borderRadius: Radius.sm,
  },
  errorBannerText: {
    color: Colors.danger,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.regular,
  },
});

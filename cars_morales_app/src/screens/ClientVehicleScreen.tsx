import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Modal,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import {
  fetchVehiclesByUserId,
  getVehicleEvidence,
  getEvidenceImageUrl,
} from '../services/vehicleService';
import { Vehicle, VehicleEvidenceMetadata } from '../types/vehicle';
import { Colors, FontSize, Fonts, Radius, Spacing, Shadows } from '../theme';
import {
  getStatusDisplay,
  isPendingAdminApproval,
} from '../constants/repairStatus';
import { Ionicons } from '@expo/vector-icons';

export default function ClientVehicleScreen() {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [evidencesByVehicle, setEvidencesByVehicle] = useState<Record<number, VehicleEvidenceMetadata[]>>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const loadVehicles = useCallback(async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    setError(null);
    try {
      const data = await fetchVehiclesByUserId(user.id);
      setVehicles(data);
      const pairs = await Promise.all(
        data.map(async (v) => {
          const list = await getVehicleEvidence(v.id).catch(() => []);
          return [v.id, list] as const;
        })
      );
      setEvidencesByVehicle(Object.fromEntries(pairs));
    } catch {
      setError('No pudimos conectar con el taller. Por favor verifica tu conexión o intenta nuevamente.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      loadVehicles();
    }, [loadVehicles])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadVehicles();
  };

  const renderStatusBadge = (status: string) => {
    const config = isPendingAdminApproval(status)
      ? { label: 'En control de calidad', color: Colors.accentLight }
      : getStatusDisplay(status);
    return (
      <View style={[styles.statusBadge, { borderColor: config.color }]}>
        <View style={[styles.statusDot, { backgroundColor: config.color }]} />
        <Text style={[styles.statusText, { color: config.color }]}>{config.label}</Text>
      </View>
    );
  };

  const renderVehicleItem = ({ item }: { item: Vehicle }) => {
    const photos = evidencesByVehicle[item.id] || [];
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.plateBadge}>
            <Text style={styles.plateText}>{item.plate}</Text>
          </View>
          {renderStatusBadge(item.repairStatus)}
        </View>

        <Text style={styles.modelText}>{item.model}</Text>

        {item.quoteDetails ? (
          <View style={styles.quoteBox}>
            <Text style={styles.quoteTitle}>Cotización / Presupuesto:</Text>
            <Text style={styles.quoteText}>{item.quoteDetails}</Text>
          </View>
        ) : (
          <Text style={styles.noQuoteText}>Cotización pendiente por el taller</Text>
        )}

        {item.repairNotes ? (
          <View style={[styles.quoteBox, { marginTop: Spacing.sm }]}>
            <Text style={styles.quoteTitle}>Notas del Mecánico:</Text>
            <Text style={styles.quoteText}>{item.repairNotes}</Text>
          </View>
        ) : null}

        <View style={styles.evidenceBox}>
          <Text style={styles.quoteTitle}>Evidencias Fotográficas ({photos.length})</Text>
          {photos.length === 0 ? (
            <Text style={styles.noQuoteText}>Sin fotografías adjuntas por el momento</Text>
          ) : (
            <View style={styles.thumbsRow}>
              {photos.map((ev) => {
                const url = getEvidenceImageUrl(ev.id);
                return (
                  <TouchableOpacity key={ev.id} onPress={() => setPreviewUrl(url)} activeOpacity={0.8}>
                    <Image source={{ uri: url }} style={styles.thumbImg} />
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>
      </View>
    );
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.gold} />
        <Text style={styles.loadingText}>
          Conectando con el servidor… (puede tardar hasta 30 s la primera vez)
        </Text>
      </View>
    );
  }

  if (error && vehicles.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="alert-circle-outline" size={48} color={Colors.danger} />
        <Text style={styles.errorTitle}>Error de conexión</Text>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={() => { setLoading(true); loadVehicles(); }}>
          <Text style={styles.retryBtnText}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={vehicles}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderVehicleItem}
        contentContainerStyle={vehicles.length === 0 ? styles.emptyScroll : styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.gold} colors={[Colors.gold]} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="car-outline" size={64} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>Sin vehículos</Text>
            <Text style={styles.emptySubtitle}>
              No tienes vehículos registrados. Pide al taller que vincule tu cuenta.
            </Text>
          </View>
        }
      />

      <Modal visible={Boolean(previewUrl)} transparent animationType="fade" onRequestClose={() => setPreviewUrl(null)}>
        <View style={styles.previewOverlay}>
          <TouchableOpacity style={styles.previewClose} onPress={() => setPreviewUrl(null)}>
            <Ionicons name="close-circle" size={34} color={Colors.textWhite} />
          </TouchableOpacity>
          {previewUrl && <Image source={{ uri: previewUrl }} style={styles.previewFull} resizeMode="contain" />}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgBody },
  listContent: { padding: Spacing.lg, paddingBottom: Spacing['3xl'] },
  emptyScroll: { flexGrow: 1, justifyContent: 'center', padding: Spacing.xl },
  centerContainer: { flex: 1, backgroundColor: Colors.bgBody, justifyContent: 'center', alignItems: 'center', padding: Spacing.xl },
  loadingText: {
    color: Colors.textLight,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.regular,
    marginTop: Spacing.lg,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 280,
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
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm, gap: Spacing.sm },
  plateBadge: {
    backgroundColor: Colors.bgElevated,
    borderWidth: 1.5,
    borderColor: Colors.gold,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.sm,
  },
  plateText: { color: Colors.goldLight, fontFamily: Fonts.outfit.bold, fontSize: FontSize.base, letterSpacing: 1.5 },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  statusDot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  statusText: { fontSize: FontSize.xs, fontFamily: Fonts.inter.medium },
  modelText: { color: Colors.textWhite, fontSize: FontSize.lg, fontFamily: Fonts.inter.semiBold, marginTop: Spacing.xs, marginBottom: Spacing.md },
  quoteBox: {
    backgroundColor: Colors.bgElevated,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: Colors.gold,
  },
  quoteTitle: { color: Colors.goldLight, fontSize: FontSize.xs, fontFamily: Fonts.inter.medium, marginBottom: 4 },
  quoteText: { color: Colors.textLight, fontSize: FontSize.sm, fontFamily: Fonts.inter.regular, lineHeight: 18 },
  noQuoteText: { color: Colors.textMuted, fontSize: FontSize.xs, fontFamily: Fonts.inter.regular, fontStyle: 'italic' },
  evidenceBox: {
    marginTop: Spacing.md,
    backgroundColor: Colors.bgElevated,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  thumbsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.xs },
  thumbImg: { width: 72, height: 72, borderRadius: Radius.sm, borderWidth: 1, borderColor: Colors.borderLight },
  errorTitle: { color: Colors.textWhite, fontSize: FontSize.lg, fontFamily: Fonts.outfit.bold, marginTop: Spacing.md },
  errorText: { color: Colors.textMuted, fontSize: FontSize.sm, textAlign: 'center', marginTop: Spacing.xs, marginBottom: Spacing.lg },
  retryBtn: { backgroundColor: Colors.gold, paddingHorizontal: Spacing.xl, paddingVertical: Spacing.sm, borderRadius: Radius.md },
  retryBtnText: { color: Colors.bgSection, fontSize: FontSize.sm, fontFamily: Fonts.outfit.bold },
  emptyContainer: { alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { color: Colors.textWhite, fontSize: FontSize.lg, fontFamily: Fonts.outfit.bold, marginTop: Spacing.md },
  emptySubtitle: { color: Colors.textMuted, fontSize: FontSize.sm, textAlign: 'center', marginTop: Spacing.xs },
  previewOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.92)', justifyContent: 'center', alignItems: 'center', padding: Spacing.lg },
  previewClose: { position: 'absolute', top: 48, right: 20, zIndex: 10 },
  previewFull: { width: '100%', height: '80%' },
});

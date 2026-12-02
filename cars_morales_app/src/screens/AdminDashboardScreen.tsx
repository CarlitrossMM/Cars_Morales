import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Fonts, Radius, Spacing, Shadows } from '../theme';
import { fetchVehiclesFromApi, getCachedVehicles } from '../services/vehicleService';
import { Vehicle } from '../types/vehicle';
import { isPendingAdminApproval, isReadyForDelivery } from '../constants/repairStatus';
import { OfflineSyncBanner } from '../components/OfflineSyncBanner';

export default function AdminDashboardScreen({ navigation }: any) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const cached = await getCachedVehicles();
      if (cached && cached.length > 0) {
        setVehicles(cached);
        setLoading(false);
      }
      const data = await fetchVehiclesFromApi();
      setVehicles(data);
    } catch {
      // keep cached data
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const totalVehicles = vehicles.length;
  const pendingApprovals = vehicles.filter((v) => isPendingAdminApproval(v.repairStatus));
  const inDiagnosis = vehicles.filter((v) => v.repairStatus === 'En diagnóstico').length;
  const inProcess = vehicles.filter(
    (v) => v.repairStatus === 'Hojalatería' || v.repairStatus === 'Pintura' || v.repairStatus === 'Reparando'
  ).length;
  const readyCount = vehicles.filter((v) => isReadyForDelivery(v.repairStatus)).length;

  if (loading && !refreshing && vehicles.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.gold} />
        <Text style={styles.loadingText}>Cargando métricas de taller…</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.gold} colors={[Colors.gold]} />
      }
    >
      <OfflineSyncBanner onSynced={loadData} />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>RESUMEN GENERAL</Text>
        <Text style={styles.headerSubtitle}>Operaciones activas en taller</Text>
      </View>

      {/* Validaciones Pendientes */}
      {pendingApprovals.length > 0 && (
        <View style={styles.pendingBox}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm }}>
            <Ionicons name="shield-checkmark" size={20} color={Colors.goldLight} style={{ marginRight: 8 }} />
            <Text style={styles.pendingTitle}>
              VALIDACIONES PENDIENTES ({pendingApprovals.length})
            </Text>
          </View>
          {pendingApprovals.map((v) => (
            <TouchableOpacity
              key={v.id}
              style={styles.pendingItem}
              onPress={() =>
                navigation.navigate('VehiclesTab', {
                  screen: 'VehicleDetail',
                  params: { vehicleId: v.id, plate: v.plate },
                })
              }
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.pendingPlate}>{v.plate} — {v.model}</Text>
                <Text style={styles.pendingSub}>Toca para revisar fotos y aprobar entrega</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Colors.goldLight} />
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Tarjeta principal Total */}
      <View style={styles.heroCard}>
        <View style={styles.heroRow}>
          <View>
            <Text style={styles.heroLabel}>Total de Unidades</Text>
            <Text style={styles.heroNumber}>{totalVehicles}</Text>
          </View>
          <View style={styles.heroIconBox}>
            <Ionicons name="car-sport" size={32} color={Colors.gold} />
          </View>
        </View>
      </View>

      {/* Grid de desglose */}
      <Text style={styles.sectionTitle}>ETAPAS DE REPARACIÓN</Text>
      <View style={styles.metricsGrid}>
        <View style={[styles.metricCard, { borderLeftColor: Colors.accentLight }]}>
          <Text style={styles.metricLabel}>En diagnóstico</Text>
          <Text style={[styles.metricNumber, { color: Colors.accentLight }]}>{inDiagnosis}</Text>
        </View>

        <View style={[styles.metricCard, { borderLeftColor: Colors.goldLight }]}>
          <Text style={styles.metricLabel}>En proceso</Text>
          <Text style={[styles.metricNumber, { color: Colors.goldLight }]}>{inProcess}</Text>
        </View>

        <View style={[styles.metricCard, { borderLeftColor: Colors.gold }]}>
          <Text style={styles.metricLabel}>Por validar</Text>
          <Text style={[styles.metricNumber, { color: Colors.gold }]}>{pendingApprovals.length}</Text>
        </View>

        <View style={[styles.metricCard, { borderLeftColor: Colors.success }]}>
          <Text style={styles.metricLabel}>Listos entrega</Text>
          <Text style={[styles.metricNumber, { color: Colors.success }]}>{readyCount}</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>ACCIONES RÁPIDAS</Text>
      <TouchableOpacity
        style={styles.actionBtn}
        onPress={() => navigation.navigate('VehiclesTab', { screen: 'VehicleRegister' })}
      >
        <Ionicons name="add-circle-outline" size={22} color={Colors.gold} />
        <Text style={styles.actionBtnText}>Registrar Nuevo Vehículo</Text>
        <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} style={{ marginLeft: 'auto' }} />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.actionBtn}
        onPress={() => navigation.navigate('VehiclesTab', { screen: 'VehicleList' })}
      >
        <Ionicons name="list-outline" size={22} color={Colors.gold} />
        <Text style={styles.actionBtnText}>Ver Directorio Completo</Text>
        <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} style={{ marginLeft: 'auto' }} />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.actionBtn}
        onPress={() => navigation.navigate('UsersTab')}
      >
        <Ionicons name="people-outline" size={22} color={Colors.gold} />
        <Text style={styles.actionBtnText}>Gestionar Usuarios y Roles</Text>
        <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} style={{ marginLeft: 'auto' }} />
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgBody },
  content: { padding: Spacing.lg, paddingBottom: Spacing['3xl'] },
  centerContainer: { flex: 1, backgroundColor: Colors.bgBody, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: Colors.textLight, marginTop: Spacing.md, fontSize: FontSize.sm, fontFamily: Fonts.inter.regular },
  header: { marginBottom: Spacing.lg },
  headerTitle: { color: Colors.gold, fontSize: FontSize.xl, fontFamily: Fonts.outfit.bold, letterSpacing: 1.5 },
  headerSubtitle: { color: Colors.textMuted, fontSize: FontSize.xs, fontFamily: Fonts.inter.regular, marginTop: 2 },
  pendingBox: {
    backgroundColor: 'rgba(212,160,23,0.12)',
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Colors.gold,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  pendingTitle: { color: Colors.goldLight, fontSize: FontSize.xs, fontFamily: Fonts.outfit.bold, letterSpacing: 0.8 },
  pendingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginTop: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  pendingPlate: { color: Colors.textWhite, fontSize: FontSize.sm, fontFamily: Fonts.inter.semiBold },
  pendingSub: { color: Colors.goldLight, fontSize: 11, fontFamily: Fonts.inter.regular, marginTop: 2 },
  heroCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.borderGold,
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
    ...Shadows.gold,
  },
  heroRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroLabel: { color: Colors.textLight, fontSize: FontSize.sm, fontFamily: Fonts.inter.medium },
  heroNumber: { color: Colors.textWhite, fontSize: FontSize['4xl'], fontFamily: Fonts.outfit.bold, marginTop: Spacing.xs },
  heroIconBox: {
    width: 60,
    height: 60,
    borderRadius: Radius.lg,
    backgroundColor: 'rgba(212,160,23,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.borderGold,
  },
  sectionTitle: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontFamily: Fonts.outfit.semiBold,
    letterSpacing: 1.2,
    marginBottom: Spacing.md,
  },
  metricsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: Spacing.xl },
  metricCard: {
    width: '48%',
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    borderLeftWidth: 4,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.card,
  },
  metricLabel: { color: Colors.textMuted, fontSize: FontSize.xs, fontFamily: Fonts.inter.regular },
  metricNumber: { fontSize: FontSize['2xl'], fontFamily: Fonts.outfit.bold, marginTop: Spacing.xs },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.sm,
    ...Shadows.card,
  },
  actionBtnText: { color: Colors.textWhite, fontSize: FontSize.sm, fontFamily: Fonts.inter.medium, marginLeft: Spacing.md },
});

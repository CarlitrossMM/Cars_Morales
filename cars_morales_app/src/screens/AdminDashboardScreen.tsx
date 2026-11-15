import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Fonts, Radius, Spacing, Shadows } from '../theme';
import { fetchVehiclesFromApi } from '../services/vehicleService';
import { Vehicle } from '../types/vehicle';
import { REPAIR_STATUS } from '../constants/repairStatus';

export default function AdminDashboardScreen({ navigation }: any) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchVehiclesFromApi();
      setVehicles(data);
    } catch (err: any) {
      setError('Error al sincronizar datos del taller.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  // Cálculos de métricas
  const totalVehicles = vehicles.length;
  const statusCounts = REPAIR_STATUS.reduce((acc, status) => {
    acc[status] = vehicles.filter((v) => v.repairStatus === status).length;
    return acc;
  }, {} as Record<string, number>);

  if (loading && !refreshing) {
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
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={Colors.gold}
          colors={[Colors.gold]}
        />
      }
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>RESUMEN GENERAL</Text>
        <Text style={styles.headerSubtitle}>Operaciones activas en taller</Text>
      </View>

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

      {/* Grid de desglose por estado canónico */}
      <Text style={styles.sectionTitle}>ETAPAS DE REPARACIÓN</Text>
      <View style={styles.metricsGrid}>
        <View style={[styles.metricCard, { borderLeftColor: Colors.accentLight }]}>
          <Text style={styles.metricLabel}>En diagnóstico</Text>
          <Text style={[styles.metricNumber, { color: Colors.accentLight }]}>
            {statusCounts['En diagnóstico'] || 0}
          </Text>
        </View>

        <View style={[styles.metricCard, { borderLeftColor: Colors.goldLight }]}>
          <Text style={styles.metricLabel}>Hojalatería</Text>
          <Text style={[styles.metricNumber, { color: Colors.goldLight }]}>
            {statusCounts['Hojalatería'] || 0}
          </Text>
        </View>

        <View style={[styles.metricCard, { borderLeftColor: Colors.statusPaint }]}>
          <Text style={styles.metricLabel}>Pintura</Text>
          <Text style={[styles.metricNumber, { color: Colors.statusPaint }]}>
            {statusCounts['Pintura'] || 0}
          </Text>
        </View>

        <View style={[styles.metricCard, { borderLeftColor: Colors.success }]}>
          <Text style={styles.metricLabel}>Listos para entrega</Text>
          <Text style={[styles.metricNumber, { color: Colors.success }]}>
            {statusCounts['Listo'] || 0}
          </Text>
        </View>
      </View>

      {/* Atajos Rápidos */}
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgBody,
  },
  content: {
    padding: Spacing.lg,
    paddingBottom: Spacing['3xl'],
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
  header: {
    marginVertical: Spacing.md,
  },
  headerTitle: {
    color: Colors.gold,
    fontSize: FontSize.xl,
    fontFamily: Fonts.outfit.bold,
    letterSpacing: 1.5,
  },
  headerSubtitle: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.regular,
    marginTop: 2,
  },
  heroCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.borderGold,
    padding: Spacing.xl,
    marginVertical: Spacing.md,
    ...Shadows.gold,
  },
  heroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroLabel: {
    color: Colors.textLight,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.medium,
  },
  heroNumber: {
    color: Colors.goldLight,
    fontSize: FontSize['4xl'],
    fontFamily: Fonts.outfit.bold,
    marginTop: Spacing.xs,
  },
  heroIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.bgElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  sectionTitle: {
    color: Colors.textLight,
    fontSize: FontSize.xs,
    fontFamily: Fonts.outfit.semiBold,
    letterSpacing: 1,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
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
  metricLabel: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.medium,
  },
  metricNumber: {
    fontSize: FontSize['2xl'],
    fontFamily: Fonts.outfit.bold,
    marginTop: Spacing.xs,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  actionBtnText: {
    color: Colors.textWhite,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.medium,
    marginLeft: Spacing.md,
  },
});

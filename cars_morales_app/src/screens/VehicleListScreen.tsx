import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import Fuse from 'fuse.js';
import { Ionicons } from '@expo/vector-icons';
import { Vehicle } from '../types/vehicle';
import { VehicleStackParamList } from '../navigation/types';
import {
  getCachedVehicles,
  fetchVehiclesFromApi,
} from '../services/vehicleService';
import { Colors, FontSize, Fonts, Radius, Spacing, Shadows } from '../theme';
import { REPAIR_STATUS_CONFIG, RepairStatus } from '../constants/repairStatus';

type VehicleListNavigationProp = StackNavigationProp<
  VehicleStackParamList,
  'VehicleList'
>;

interface Props {
  navigation: VehicleListNavigationProp;
}

export default function VehicleListScreen({ navigation }: Props) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Carga con estrategia Cache-First
  const loadVehiclesData = useCallback(async (isRefresh = false) => {
    if (!isRefresh) {
      const cached = await getCachedVehicles();
      if (cached && cached.length > 0) {
        setVehicles(cached);
        setLoading(false);
      }
    }

    try {
      const apiData = await fetchVehiclesFromApi();
      setVehicles(apiData);
      setErrorMessage(null);
    } catch (error) {
      if (!isRefresh && vehicles.length === 0) {
        setErrorMessage('Sin conexión con el servidor. Mostrando caché si existe.');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [vehicles.length]);

  useEffect(() => {
    loadVehiclesData();
  }, [loadVehiclesData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadVehiclesData(true);
  };

  // Motor de Búsqueda Difusa con Fuse.js
  const fuse = useMemo(() => {
    return new Fuse(vehicles, {
      keys: [
        'plate',
        'model',
        'ownerName',
        'user.name',
      ],
      threshold: 0.35,
      ignoreLocation: true,
    });
  }, [vehicles]);

  const filteredVehicles = useMemo(() => {
    if (!searchQuery.trim()) {
      return vehicles;
    }
    return fuse.search(searchQuery.trim()).map((result) => result.item);
  }, [fuse, searchQuery, vehicles]);

  const renderStatusBadge = (status: string) => {
    const config = REPAIR_STATUS_CONFIG[status as RepairStatus] || {
      label: status,
      color: Colors.textMuted,
    };
    return (
      <View style={[styles.statusBadge, { borderColor: config.color }]}>
        <View style={[styles.statusDot, { backgroundColor: config.color }]} />
        <Text style={[styles.statusBadgeText, { color: config.color }]}>
          {config.label}
        </Text>
      </View>
    );
  };

  const renderItem = ({ item }: { item: Vehicle }) => {
    const ownerDisplay = item.user?.name || item.ownerName || 'Sin asignar';
    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.8}
        onPress={() =>
          navigation.navigate('VehicleDetail', {
            vehicleId: item.id,
            plate: item.plate,
          })
        }
      >
        <View style={styles.cardHeader}>
          <View style={styles.plateContainer}>
            <Text style={styles.plateText}>{item.plate}</Text>
          </View>
          {renderStatusBadge(item.repairStatus)}
        </View>

        <Text style={styles.modelText}>{item.model}</Text>

        <View style={styles.cardFooter}>
          <View style={styles.ownerRow}>
            <Ionicons name="person-outline" size={14} color={Colors.textMuted} style={{ marginRight: 4 }} />
            <Text style={styles.ownerText}>{ownerDisplay}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Buscador */}
      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={18} color={Colors.textMuted} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por placa, modelo o propietario…"
          placeholderTextColor={Colors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
          clearButtonMode="while-editing"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {errorMessage && (
        <View style={styles.warningBanner}>
          <Ionicons name="cloud-offline-outline" size={16} color={Colors.gold} style={{ marginRight: 6 }} />
          <Text style={styles.warningText}>{errorMessage}</Text>
        </View>
      )}

      {loading && !refreshing ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={Colors.gold} />
          <Text style={styles.loaderText}>Sincronizando vehículos…</Text>
        </View>
      ) : (
        <FlatList
          data={filteredVehicles}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={
            filteredVehicles.length === 0 ? styles.emptyListContent : styles.listContent
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.gold}
              colors={[Colors.gold]}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="car-outline" size={56} color={Colors.textMuted} />
              <Text style={styles.emptyTitle}>
                {searchQuery ? 'Sin coincidencias' : 'Directorio Vacío'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {searchQuery
                  ? `No se encontraron unidades con "${searchQuery}"`
                  : 'No hay unidades registradas en el taller.'}
              </Text>
            </View>
          }
        />
      )}

      {/* FAB para registrar */}
      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('VehicleRegister')}
      >
        <Ionicons name="add" size={28} color={Colors.bgSection} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgBody,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    height: 46,
  },
  searchIcon: {
    marginRight: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    color: Colors.textWhite,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.regular,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(212, 160, 23, 0.1)',
    marginHorizontal: Spacing.lg,
    padding: Spacing.sm,
    borderRadius: Radius.sm,
    marginBottom: Spacing.xs,
  },
  warningText: {
    color: Colors.goldLight,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.regular,
    flex: 1,
  },
  listContent: {
    padding: Spacing.lg,
    paddingBottom: 90,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderText: {
    marginTop: Spacing.md,
    color: Colors.textLight,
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
  plateContainer: {
    backgroundColor: Colors.bgElevated,
    borderWidth: 1.5,
    borderColor: Colors.gold,
    paddingHorizontal: Spacing.md,
    paddingVertical: 2,
    borderRadius: Radius.sm,
  },
  plateText: {
    color: Colors.goldLight,
    fontSize: FontSize.sm,
    fontFamily: Fonts.outfit.bold,
    letterSpacing: 1.5,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusBadgeText: {
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.medium,
  },
  modelText: {
    color: Colors.textWhite,
    fontSize: FontSize.base,
    fontFamily: Fonts.inter.semiBold,
    marginTop: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.xs,
    marginTop: Spacing.xs,
  },
  ownerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ownerText: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.regular,
  },
  emptyContainer: {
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
    marginTop: 4,
    maxWidth: 260,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.gold,
  },
});

import React, { useState, useMemo, useCallback, useEffect } from 'react';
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
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import Fuse from 'fuse.js';
import { Ionicons } from '@expo/vector-icons';
import { MechanicStackParamList } from '../../navigation/types';
import { Colors, FontSize, Fonts, Radius, Spacing, Shadows } from '../../theme';
import { useAuth } from '../../context/AuthContext';
import { Vehicle } from '../../types/vehicle';
import { getCachedVehicles, fetchVehiclesFromApi } from '../../services/vehicleService';
import { getStatusDisplay, isPendingAdminApproval, isReadyForDelivery } from '../../constants/repairStatus';
import { OfflineSyncBanner } from '../../components/OfflineSyncBanner';
import { OfflineSyncItem, subscribeOfflineSync } from '../../services/offlineSyncService';

type NavigationProp = StackNavigationProp<MechanicStackParamList, 'MechanicHome'>;

interface Props {
  navigation: NavigationProp;
}

export default function MechanicHomeScreen({ navigation }: Props) {
  const { user, logout } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [syncQueue, setSyncQueue] = useState<OfflineSyncItem[]>([]);

  useEffect(() => {
    return subscribeOfflineSync((state) => setSyncQueue(state.queue));
  }, []);

  const loadVehicles = useCallback(async (isRefresh = false) => {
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
    } catch {
      const cached = await getCachedVehicles();
      if (cached && cached.length > 0) {
        setVehicles(cached);
      }
      setErrorMessage('No fue posible obtener la información');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadVehicles();
    }, [loadVehicles])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadVehicles(true);
  };

  // Métricas reales del taller
  const totalInShop = vehicles.length;
  const inDiagnosis = vehicles.filter((v) => v.repairStatus === 'En diagnóstico' || v.repairStatus === 'En revisión').length;
  const inProcess = vehicles.filter(
    (v) => v.repairStatus === 'Reparando' || v.repairStatus === 'Hojalatería' || v.repairStatus === 'Pintura'
  ).length;
  const pendingOrReady = vehicles.filter(
    (v) => isPendingAdminApproval(v.repairStatus) || isReadyForDelivery(v.repairStatus)
  ).length;

  const fuse = useMemo(() => {
    return new Fuse(vehicles, {
      keys: ['plate', 'model', 'ownerName', 'user.name'],
      threshold: 0.35,
      ignoreLocation: true,
    });
  }, [vehicles]);

  const filteredVehicles = useMemo(() => {
    if (!searchQuery.trim()) return vehicles;
    return fuse.search(searchQuery.trim()).map((r) => r.item);
  }, [fuse, searchQuery, vehicles]);

  const renderVehicleItem = ({ item }: { item: Vehicle }) => {
    const statusDisplay = getStatusDisplay(item.repairStatus);
    const ownerDisplay = item.user?.name || item.ownerName || 'Cliente de paso';
    const hasPendingSync = syncQueue.some((q) => String(q.vehicleId) === String(item.id));

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.82}
        onPress={() =>
          navigation.navigate('MechanicVehicleDetail', {
            vehicleId: item.id,
            vehicle: item,
          })
        }
      >
        <View style={styles.cardHeader}>
          <View style={styles.plateBadge}>
            <Text style={styles.plateText}>{item.plate}</Text>
          </View>
          <View style={[styles.statusBadge, { borderColor: statusDisplay.color }]}>
            <View style={[styles.statusDot, { backgroundColor: statusDisplay.color }]} />
            <Text style={[styles.statusText, { color: statusDisplay.color }]}>
              {statusDisplay.label}
            </Text>
          </View>
        </View>

        <Text style={styles.modelText}>{item.model}</Text>

        <View style={styles.infoRow}>
          <Ionicons name="person-outline" size={14} color={Colors.textMuted} style={{ marginRight: 6 }} />
          <Text style={styles.infoText}>{ownerDisplay}</Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="build-outline" size={14} color={Colors.gold} style={{ marginRight: 6 }} />
          <Text style={styles.reasonText} numberOfLines={1}>
            {item.repairNotes || item.quoteDetails || 'Sin observaciones registradas'}
          </Text>
        </View>

        {hasPendingSync && (
          <View style={styles.pendingSyncPill}>
            <Ionicons name="cloud-upload-outline" size={12} color={Colors.goldLight} style={{ marginRight: 4 }} />
            <Text style={styles.pendingSyncText}>Pendiente de sincronizar</Text>
          </View>
        )}

        <View style={styles.cardFooter}>
          <Text style={styles.footerPrompt}>Toca para gestionar estado, notas y evidencias</Text>
          <Ionicons name="chevron-forward" size={16} color={Colors.gold} />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* Encabezado */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={{ flex: 1, paddingRight: Spacing.sm }}>
            <Text style={styles.headerTitle}>Panel Operativo - Taller Cars Morales</Text>
            <View style={styles.roleBadgeContainer}>
              <View style={styles.roleDot} />
              <Text style={styles.roleBadgeText}>
                {user?.name || 'Mecánico en Piso'}
              </Text>
            </View>
          </View>
          <TouchableOpacity style={styles.logoutBtn} onPress={logout} activeOpacity={0.7}>
            <Ionicons name="log-out-outline" size={20} color={Colors.danger} />
          </TouchableOpacity>
        </View>
      </View>

      <OfflineSyncBanner onSynced={() => loadVehicles(true)} />

      {errorMessage && (
        <View style={styles.warningBanner}>
          <Ionicons name="cloud-offline-outline" size={16} color={Colors.gold} style={{ marginRight: 6 }} />
          <Text style={styles.warningText}>{errorMessage}</Text>
        </View>
      )}

      {/* Widgets resumen */}
      <View style={styles.widgetsGrid}>
        <View style={[styles.widgetCard, { borderLeftColor: Colors.gold }]}>
          <Text style={styles.widgetLabel}>En taller</Text>
          <Text style={[styles.widgetVal, { color: Colors.goldLight }]}>{totalInShop}</Text>
        </View>
        <View style={[styles.widgetCard, { borderLeftColor: Colors.accentLight }]}>
          <Text style={styles.widgetLabel}>Diagnóstico</Text>
          <Text style={[styles.widgetVal, { color: Colors.accentLight }]}>{inDiagnosis}</Text>
        </View>
        <View style={[styles.widgetCard, { borderLeftColor: Colors.goldDark }]}>
          <Text style={styles.widgetLabel}>En proceso</Text>
          <Text style={[styles.widgetVal, { color: Colors.goldLight }]}>{inProcess}</Text>
        </View>
        <View style={[styles.widgetCard, { borderLeftColor: Colors.success }]}>
          <Text style={styles.widgetLabel}>Validar/Listo</Text>
          <Text style={[styles.widgetVal, { color: Colors.success }]}>{pendingOrReady}</Text>
        </View>
      </View>

      {/* Botón Principal Grande: Escanear Placa */}
      <View style={styles.scanBtnContainer}>
        <TouchableOpacity
          style={styles.btnScanner}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('MechanicScanner')}
        >
          <Ionicons name="scan-circle-outline" size={26} color={Colors.bgSection} style={{ marginRight: 10 }} />
          <Text style={styles.btnScannerText}>ESCANEAR PLACA (AUTO / MOTO)</Text>
        </TouchableOpacity>
      </View>

      {/* Barra de búsqueda difusa Fuse.js */}
      <View style={styles.searchBarContainer}>
        <Ionicons name="search-outline" size={18} color={Colors.textMuted} style={{ marginRight: 8 }} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por placa, modelo o propietario..."
          placeholderTextColor={Colors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="characters"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Lista de vehículos reales */}
      {loading && !refreshing ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={Colors.gold} />
          <Text style={styles.loaderText}>Consultando...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredVehicles}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderVehicleItem}
          contentContainerStyle={styles.listContent}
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
              <Ionicons name="car-outline" size={48} color={Colors.textMuted} />
              <Text style={styles.emptyText}>No se encontraron vehículos coincidentes</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgBody,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    backgroundColor: Colors.bgSurface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    color: Colors.textWhite,
    fontSize: FontSize.base,
    fontFamily: Fonts.outfit.bold,
  },
  roleBadgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(212, 160, 23, 0.15)',
    borderWidth: 1,
    borderColor: Colors.borderGold,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    alignSelf: 'flex-start',
    marginTop: Spacing.xs,
  },
  roleDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.gold,
    marginRight: 6,
  },
  roleBadgeText: {
    color: Colors.goldLight,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.medium,
  },
  logoutBtn: {
    padding: Spacing.sm,
    borderRadius: Radius.md,
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(212, 160, 23, 0.12)',
    borderWidth: 1,
    borderColor: Colors.borderGold,
    borderRadius: Radius.md,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  warningText: {
    color: Colors.goldLight,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.medium,
    flex: 1,
  },
  widgetsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.md,
  },
  widgetCard: {
    width: '23.5%',
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
    borderLeftWidth: 3.5,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: 6,
    alignItems: 'center',
    ...Shadows.card,
  },
  widgetLabel: {
    color: Colors.textMuted,
    fontSize: 10,
    fontFamily: Fonts.inter.medium,
    textAlign: 'center',
  },
  widgetVal: {
    fontSize: FontSize.xl,
    fontFamily: Fonts.outfit.bold,
    marginTop: 2,
  },
  scanBtnContainer: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.md,
  },
  btnScanner: {
    backgroundColor: Colors.gold,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.lg,
    ...Shadows.gold,
  },
  btnScannerText: {
    color: Colors.bgSection,
    fontSize: FontSize.sm,
    fontFamily: Fonts.outfit.bold,
    letterSpacing: 0.8,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgInput,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
    paddingHorizontal: Spacing.md,
    height: 46,
  },
  searchInput: {
    flex: 1,
    color: Colors.textWhite,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.regular,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderText: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.regular,
    marginTop: Spacing.md,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing['3xl'],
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
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  plateBadge: {
    backgroundColor: Colors.bgElevated,
    borderWidth: 1.5,
    borderColor: Colors.gold,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.sm,
  },
  plateText: {
    color: Colors.goldLight,
    fontFamily: Fonts.outfit.bold,
    fontSize: FontSize.sm,
    letterSpacing: 1.5,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusText: {
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.medium,
  },
  modelText: {
    color: Colors.textWhite,
    fontSize: FontSize.base,
    fontFamily: Fonts.inter.semiBold,
    marginTop: 2,
    marginBottom: Spacing.xs,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  infoText: {
    color: Colors.textLight,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.regular,
  },
  reasonText: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.regular,
    flex: 1,
  },
  pendingSyncPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(212, 160, 23, 0.16)',
    borderWidth: 1,
    borderColor: Colors.borderGold,
  },
  pendingSyncText: {
    color: Colors.goldLight,
    fontSize: 11,
    fontFamily: Fonts.inter.medium,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.sm,
    marginTop: Spacing.md,
  },
  footerPrompt: {
    color: Colors.goldLight,
    fontSize: 11,
    fontFamily: Fonts.inter.regular,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing['2xl'],
  },
  emptyText: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.regular,
    marginTop: Spacing.sm,
  },
});

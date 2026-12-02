import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
  Modal,
  FlatList,
  Image,
} from 'react-native';
import { RouteProp, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { VehicleStackParamList } from '../navigation/types';
import { Vehicle, VehicleEvidenceMetadata } from '../types/vehicle';
import {
  fetchVehicleById,
  updateVehicleStatus,
  updateVehicleQuote,
  linkVehicleToUser,
  getVehicleEvidence,
  getEvidenceImageUrl,
  deleteVehicleEvidence,
  approveVehicleReady,
  rejectVehicleApproval,
} from '../services/vehicleService';
import { authService } from '../services/authService';
import { UserData, useAuth } from '../context/AuthContext';
import { Colors, FontSize, Fonts, Radius, Spacing, Shadows } from '../theme';
import {
  REPAIR_STATUS,
  getStatusDisplay,
  isPendingAdminApproval,
} from '../constants/repairStatus';
import { FormScreen } from '../components/FormScreen';
import { OfflineSyncBanner } from '../components/OfflineSyncBanner';

type VehicleDetailRouteProp = RouteProp<VehicleStackParamList, 'VehicleDetail'>;
type VehicleDetailNavProp = StackNavigationProp<VehicleStackParamList, 'VehicleDetail'>;

interface Props {
  route: VehicleDetailRouteProp;
  navigation: VehicleDetailNavProp;
}

export default function VehicleDetailScreen({ route, navigation }: Props) {
  const { user } = useAuth();
  const { vehicleId } = route.params;

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [evidences, setEvidences] = useState<VehicleEvidenceMetadata[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingStatus, setSavingStatus] = useState(false);

  const [quoteText, setQuoteText] = useState('');
  const [isEditingQuote, setIsEditingQuote] = useState(false);
  const [savingQuote, setSavingQuote] = useState(false);

  const [isLinkModalVisible, setIsLinkModalVisible] = useState(false);
  const [usersList, setUsersList] = useState<UserData[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [linkingUser, setLinkingUser] = useState(false);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const [rejectNotes, setRejectNotes] = useState('');

  const loadVehicleDetails = useCallback(async () => {
    try {
      const [current, evList] = await Promise.all([
        fetchVehicleById(vehicleId),
        getVehicleEvidence(vehicleId).catch(() => []),
      ]);
      if (current) {
        setVehicle(current);
        setQuoteText(current.quoteDetails || '');
        setEvidences(evList);
      } else {
        Alert.alert('No encontrado', 'El vehículo solicitado no existe.');
        navigation.goBack();
      }
    } catch {
      Alert.alert('Error', 'No se pudo obtener información del vehículo.');
    } finally {
      setLoading(false);
    }
  }, [navigation, vehicleId]);

  useFocusEffect(
    useCallback(() => {
      loadVehicleDetails();
    }, [loadVehicleDetails])
  );

  const handleStatusChange = async (newStatus: string) => {
    if (!vehicle || vehicle.repairStatus === newStatus || savingStatus) return;
    setSavingStatus(true);
    try {
      const updated = await updateVehicleStatus(vehicle.id, newStatus, {
        role: user?.role || 'ADMIN',
        name: user?.name || 'Administrador',
      });
      setVehicle(updated);
      Alert.alert('Estado Actualizado', `La unidad ahora está en: "${getStatusDisplay(updated.repairStatus).label}"`);
    } catch (err: any) {
      if (err?.queuedOffline) {
        setVehicle((prev) => (prev ? { ...prev, repairStatus: err.optimisticStatus || newStatus } : prev));
        Alert.alert('Modo Offline', 'Cambio guardado en cola local. Pendiente de sincronizar.');
      } else {
        Alert.alert('Error', 'No se pudo actualizar el estado de reparación.');
      }
    } finally {
      setSavingStatus(false);
    }
  };

  const handleApproveReady = async () => {
    if (!vehicle || savingStatus) return;
    setSavingStatus(true);
    try {
      const updated = await approveVehicleReady(vehicle.id, { id: user?.id, name: user?.name });
      setVehicle(updated);
      Alert.alert(
        '¡Entrega Validada!',
        'El vehículo pasó a Listo para entrega y se envió la notificación al Cliente y su Smartwatch.'
      );
    } catch {
      Alert.alert('Error', 'No se pudo aprobar la entrega. Verifica tu conexión.');
    } finally {
      setSavingStatus(false);
    }
  };

  const handleConfirmReject = async () => {
    if (!vehicle || savingStatus) return;
    setSavingStatus(true);
    try {
      const updated = await rejectVehicleApproval(vehicle.id, 'En diagnóstico', rejectNotes.trim());
      setVehicle(updated);
      setRejectModalVisible(false);
      setRejectNotes('');
      Alert.alert('Devuelto a taller', 'El vehículo regresó a taller con tus observaciones.');
    } catch {
      Alert.alert('Error', 'No se pudo devolver el vehículo.');
    } finally {
      setSavingStatus(false);
    }
  };

  const handleSaveQuote = async () => {
    if (!vehicle || savingQuote) return;
    setSavingQuote(true);
    try {
      const updated = await updateVehicleQuote(vehicle.id, quoteText.trim());
      setVehicle(updated);
      setIsEditingQuote(false);
      Alert.alert('Cotización guardada', 'El presupuesto ha sido actualizado.');
    } catch (err: any) {
      if (err?.queuedOffline) {
        setVehicle((prev) => (prev ? { ...prev, quoteDetails: quoteText.trim() } : prev));
        setIsEditingQuote(false);
        Alert.alert('Modo Offline', 'Cotización guardada localmente. Pendiente de sincronizar.');
      } else {
        Alert.alert('Error', 'No se pudo actualizar la cotización.');
      }
    } finally {
      setSavingQuote(false);
    }
  };

  const openLinkModal = async () => {
    setIsLinkModalVisible(true);
    setLoadingUsers(true);
    try {
      const users = await authService.getUsers();
      const clientsOnly = users.filter((u) => u.role === 'CLIENT' || !u.role);
      setUsersList(clientsOnly.length > 0 ? clientsOnly : users);
    } catch {
      Alert.alert('Error', 'No se pudo cargar la lista de usuarios.');
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleLinkUser = async (userToLink: UserData) => {
    if (!vehicle) return;
    setLinkingUser(true);
    try {
      const updated = await linkVehicleToUser(vehicle.id, userToLink.id);
      setVehicle(updated);
      setIsLinkModalVisible(false);
      Alert.alert('¡Vinculado con éxito!', `Vehículo asignado a ${userToLink.name}.`);
    } catch {
      Alert.alert('Error', 'No se pudo vincular el usuario al vehículo.');
    } finally {
      setLinkingUser(false);
    }
  };

  const handleDeleteEvidence = (evidenceId: number) => {
    if (!vehicle) return;
    Alert.alert('Eliminar evidencia', '¿Eliminar esta fotografía?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteVehicleEvidence(vehicle.id, evidenceId);
            await loadVehicleDetails();
          } catch {
            Alert.alert('Error', 'No se pudo eliminar la fotografía.');
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.gold} />
        <Text style={styles.loadingText}>Cargando expediente técnico…</Text>
      </View>
    );
  }

  if (!vehicle) return null;

  const filteredUsers = usersList.filter(
    (u) =>
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <FormScreen>
      <OfflineSyncBanner vehicleId={vehicle.id} onSynced={loadVehicleDetails} />

      <View style={styles.header}>
        <View style={styles.plateBadge}>
          <Text style={styles.plateText}>{vehicle.plate}</Text>
        </View>
        <Text style={styles.modelText}>{vehicle.model}</Text>
      </View>

      {/* Tarjeta de Validación Pendiente (Mecánico -> Admin) */}
      {isPendingAdminApproval(vehicle.repairStatus) && (
        <View style={styles.approvalCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
            <Ionicons name="shield-checkmark" size={20} color={Colors.goldLight} style={{ marginRight: 8 }} />
            <Text style={styles.approvalTitle}>VALIDACIÓN DE ENTREGA PENDIENTE</Text>
          </View>
          <Text style={styles.approvalSub}>
            El mecánico marcó esta unidad como lista. Revisa las fotografías de evidencia antes de notificar al cliente y su Smartwatch.
          </Text>
          <TouchableOpacity style={styles.btnApprove} onPress={handleApproveReady} disabled={savingStatus}>
            <Ionicons name="checkmark-done" size={18} color={Colors.bgSection} style={{ marginRight: 6 }} />
            <Text style={styles.btnApproveText}>Validar y Aprobar Entrega</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnReject} onPress={() => setRejectModalVisible(true)} disabled={savingStatus}>
            <Text style={styles.btnRejectText}>Devolver a Taller</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Propietario & Vinculación */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>PROPIETARIO / CLIENTE</Text>
        <View style={styles.ownerInfoRow}>
          <Ionicons
            name={vehicle.user ? 'person-circle' : 'person-circle-outline'}
            size={28}
            color={vehicle.user ? Colors.gold : Colors.textMuted}
          />
          <View style={{ marginLeft: Spacing.sm, flex: 1 }}>
            <Text style={styles.ownerName}>
              {vehicle.user?.name || vehicle.ownerName || 'Propietario de paso'}
            </Text>
            <Text style={styles.ownerSub}>
              {vehicle.user ? `Cuenta vinculada (${vehicle.user.email})` : 'Sin cuenta web vinculada'}
            </Text>
          </View>
        </View>

        {!vehicle.user && (
          <TouchableOpacity style={styles.btnLinkUser} onPress={openLinkModal} activeOpacity={0.8}>
            <Ionicons name="link" size={16} color={Colors.bgSection} style={{ marginRight: 6 }} />
            <Text style={styles.btnLinkUserText}>VINCULAR A CUENTA WEB</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Notas del Mecánico */}
      {vehicle.repairNotes ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>OBSERVACIONES DEL MECÁNICO</Text>
          <Text style={styles.quoteDisplay}>{vehicle.repairNotes}</Text>
        </View>
      ) : null}

      {/* Estado Canónico */}
      <View style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <Text style={styles.sectionTitle}>ESTADO DE REPARACIÓN</Text>
          {savingStatus && <ActivityIndicator size="small" color={Colors.gold} />}
        </View>

        <View style={styles.statusButtonsContainer}>
          {REPAIR_STATUS.map((status) => {
            const isSelected =
              vehicle.repairStatus === status ||
              (status === 'READY' && vehicle.repairStatus === 'Listo');
            const config = getStatusDisplay(status);
            return (
              <TouchableOpacity
                key={status}
                style={[
                  styles.statusSelectBtn,
                  isSelected && { borderColor: config.color, backgroundColor: 'rgba(255,255,255,0.05)' },
                ]}
                onPress={() => handleStatusChange(status)}
                disabled={savingStatus}
              >
                <View style={[styles.statusRadioDot, isSelected && { backgroundColor: config.color }]} />
                <Text style={[styles.statusSelectText, isSelected && { color: config.color, fontFamily: Fonts.inter.semiBold }]}>
                  {config.label}
                </Text>
                {isSelected && (
                  <Ionicons name="checkmark-circle" size={16} color={config.color} style={{ marginLeft: 'auto' }} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Cotización */}
      <View style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <Text style={styles.sectionTitle}>COTIZACIÓN / PRESUPUESTO</Text>
          {!isEditingQuote && (
            <TouchableOpacity onPress={() => setIsEditingQuote(true)}>
              <Text style={styles.editActionText}>Editar</Text>
            </TouchableOpacity>
          )}
        </View>

        {isEditingQuote ? (
          <View>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={quoteText}
              onChangeText={setQuoteText}
              multiline
              numberOfLines={4}
              placeholder="Detalla costos, refacciones y mano de obra…"
              placeholderTextColor={Colors.textMuted}
            />
            <View style={styles.quoteActionsRow}>
              <TouchableOpacity
                style={styles.btnCancel}
                onPress={() => {
                  setQuoteText(vehicle.quoteDetails || '');
                  setIsEditingQuote(false);
                }}
              >
                <Text style={styles.btnCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnSaveQuote} onPress={handleSaveQuote} disabled={savingQuote}>
                {savingQuote ? (
                  <ActivityIndicator size="small" color={Colors.bgSection} />
                ) : (
                  <Text style={styles.btnSaveQuoteText}>Guardar</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <Text style={styles.quoteDisplay}>
            {vehicle.quoteDetails || 'Sin detalles de cotización registrados.'}
          </Text>
        )}
      </View>

      {/* Evidencias Fotográficas Guardadas */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>EVIDENCIAS FOTOGRÁFICAS ({evidences.length})</Text>
        {evidences.length === 0 ? (
          <Text style={styles.ownerSub}>Aún no hay fotografías adjuntas.</Text>
        ) : (
          evidences.map((ev) => {
            const url = getEvidenceImageUrl(ev.id);
            return (
              <View key={ev.id} style={styles.evidenceRow}>
                <TouchableOpacity onPress={() => setPreviewUrl(url)}>
                  <Image source={{ uri: url }} style={styles.evidenceThumb} />
                </TouchableOpacity>
                <View style={{ flex: 1, marginLeft: Spacing.md }}>
                  <Text style={styles.evidenceType}>{ev.tipo}</Text>
                  {ev.description ? <Text style={styles.ownerSub}>{ev.description}</Text> : null}
                  <Text style={styles.ownerSub}>{new Date(ev.uploadedAt).toLocaleString()}</Text>
                </View>
                <TouchableOpacity onPress={() => handleDeleteEvidence(ev.id)} style={{ padding: Spacing.xs }}>
                  <Ionicons name="trash-outline" size={18} color={Colors.danger} />
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </View>

      {/* Botón a Captura */}
      <TouchableOpacity
        style={styles.btnEvidence}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('EvidenceCapture', { vehicleId: vehicle.id })}
      >
        <Ionicons name="camera" size={20} color={Colors.textWhite} style={{ marginRight: 8 }} />
        <Text style={styles.btnEvidenceText}>CAPTURAR EVIDENCIA FOTOGRÁFICA</Text>
      </TouchableOpacity>

      {/* Modal Vincular Usuario */}
      <Modal visible={isLinkModalVisible} animationType="slide" transparent onRequestClose={() => setIsLinkModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Vincular Propietario Web</Text>
              <TouchableOpacity onPress={() => setIsLinkModalVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.textLight} />
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.modalSearchInput}
              placeholder="Buscar cliente por nombre o correo…"
              placeholderTextColor={Colors.textMuted}
              value={userSearch}
              onChangeText={setUserSearch}
              autoCapitalize="none"
            />
            {loadingUsers || linkingUser ? (
              <ActivityIndicator size="large" color={Colors.gold} style={{ marginVertical: 20 }} />
            ) : (
              <FlatList
                data={filteredUsers}
                keyExtractor={(item) => String(item.id)}
                renderItem={({ item }) => (
                  <TouchableOpacity style={styles.userItem} onPress={() => handleLinkUser(item)}>
                    <Ionicons name="person-outline" size={20} color={Colors.gold} style={{ marginRight: 10 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.userName}>{item.name}</Text>
                      <Text style={styles.userEmail}>{item.email}</Text>
                    </View>
                    <Ionicons name="link-outline" size={18} color={Colors.textMuted} />
                  </TouchableOpacity>
                )}
                ListEmptyComponent={<Text style={styles.emptyUsersText}>No hay usuarios disponibles</Text>}
              />
            )}
          </View>
        </View>
      </Modal>

      {/* Modal Devolver a Taller */}
      <Modal visible={rejectModalVisible} transparent animationType="fade" onRequestClose={() => setRejectModalVisible(false)}>
        <View style={styles.previewOverlay}>
          <View style={styles.rejectCard}>
            <Text style={styles.modalTitle}>Devolver a Taller</Text>
            <TextInput
              style={[styles.input, styles.textArea, { marginTop: Spacing.md }]}
              placeholder="Motivo o detalle pendiente para el mecánico..."
              placeholderTextColor={Colors.textMuted}
              value={rejectNotes}
              onChangeText={setRejectNotes}
              multiline
            />
            <View style={styles.quoteActionsRow}>
              <TouchableOpacity style={styles.btnCancel} onPress={() => setRejectModalVisible(false)}>
                <Text style={styles.btnCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btnSaveQuote, { backgroundColor: Colors.danger }]} onPress={handleConfirmReject}>
                <Text style={[styles.btnSaveQuoteText, { color: Colors.textWhite }]}>Confirmar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Preview Imagen */}
      <Modal visible={Boolean(previewUrl)} transparent animationType="fade" onRequestClose={() => setPreviewUrl(null)}>
        <View style={styles.previewOverlay}>
          <TouchableOpacity style={styles.previewClose} onPress={() => setPreviewUrl(null)}>
            <Ionicons name="close-circle" size={34} color={Colors.textWhite} />
          </TouchableOpacity>
          {previewUrl && <Image source={{ uri: previewUrl }} style={styles.previewFull} resizeMode="contain" />}
        </View>
      </Modal>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  centerContainer: { flex: 1, backgroundColor: Colors.bgBody, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: Colors.textLight, marginTop: Spacing.md, fontSize: FontSize.sm, fontFamily: Fonts.inter.regular },
  header: { alignItems: 'center', marginVertical: Spacing.md },
  plateBadge: {
    backgroundColor: Colors.bgElevated,
    borderWidth: 2,
    borderColor: Colors.gold,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.md,
    ...Shadows.gold,
  },
  plateText: { color: Colors.goldLight, fontSize: FontSize.xl, fontFamily: Fonts.outfit.bold, letterSpacing: 2 },
  modelText: { color: Colors.textWhite, fontSize: FontSize.lg, fontFamily: Fonts.inter.semiBold, marginTop: Spacing.sm },
  approvalCard: {
    backgroundColor: 'rgba(212,160,23,0.12)',
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Colors.gold,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  approvalTitle: { color: Colors.goldLight, fontSize: FontSize.xs, fontFamily: Fonts.outfit.bold, letterSpacing: 0.8 },
  approvalSub: { color: Colors.textLight, fontSize: FontSize.xs, lineHeight: 18, marginBottom: Spacing.md },
  btnApprove: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.success,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    marginBottom: Spacing.xs,
  },
  btnApproveText: { color: Colors.bgSection, fontSize: FontSize.sm, fontFamily: Fonts.outfit.bold },
  btnReject: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.danger,
  },
  btnRejectText: { color: Colors.danger, fontSize: FontSize.xs, fontFamily: Fonts.inter.semiBold },
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    ...Shadows.card,
  },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  sectionTitle: { color: Colors.textMuted, fontSize: FontSize.xs, fontFamily: Fonts.outfit.semiBold, letterSpacing: 1, marginBottom: Spacing.xs },
  ownerInfoRow: { flexDirection: 'row', alignItems: 'center', marginVertical: Spacing.xs },
  ownerName: { color: Colors.textWhite, fontSize: FontSize.base, fontFamily: Fonts.inter.medium },
  ownerSub: { color: Colors.textMuted, fontSize: FontSize.xs, fontFamily: Fonts.inter.regular },
  btnLinkUser: {
    backgroundColor: Colors.gold,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    marginTop: Spacing.md,
  },
  btnLinkUserText: { color: Colors.bgSection, fontSize: FontSize.xs, fontFamily: Fonts.outfit.bold, letterSpacing: 1 },
  statusButtonsContainer: { marginTop: Spacing.xs },
  statusSelectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.xs,
  },
  statusRadioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.textDark, marginRight: Spacing.sm },
  statusSelectText: { color: Colors.textLight, fontSize: FontSize.sm, fontFamily: Fonts.inter.regular },
  editActionText: { color: Colors.gold, fontSize: FontSize.xs, fontFamily: Fonts.inter.medium },
  quoteDisplay: { color: Colors.textLight, fontSize: FontSize.sm, fontFamily: Fonts.inter.regular, lineHeight: 20, marginVertical: Spacing.xs },
  input: {
    backgroundColor: Colors.bgInput,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    color: Colors.textWhite,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.regular,
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  quoteActionsRow: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: Spacing.sm },
  btnCancel: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.xs, marginRight: Spacing.sm, justifyContent: 'center' },
  btnCancelText: { color: Colors.textMuted, fontSize: FontSize.xs, fontFamily: Fonts.inter.medium },
  btnSaveQuote: { backgroundColor: Colors.gold, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.xs, borderRadius: Radius.md, justifyContent: 'center' },
  btnSaveQuoteText: { color: Colors.bgSection, fontSize: FontSize.xs, fontFamily: Fonts.outfit.bold },
  evidenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgElevated,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    marginTop: Spacing.sm,
  },
  evidenceThumb: { width: 58, height: 58, borderRadius: Radius.sm, backgroundColor: Colors.bgBody },
  evidenceType: { color: Colors.goldLight, fontSize: FontSize.xs, fontFamily: Fonts.outfit.bold },
  btnEvidence: {
    backgroundColor: Colors.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    marginVertical: Spacing.md,
    ...Shadows.card,
  },
  btnEvidenceText: { color: Colors.textWhite, fontSize: FontSize.sm, fontFamily: Fonts.outfit.bold, letterSpacing: 1 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.bgCard, borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl, padding: Spacing.xl, maxHeight: '80%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  modalTitle: { color: Colors.textWhite, fontSize: FontSize.lg, fontFamily: Fonts.outfit.bold },
  modalSearchInput: {
    backgroundColor: Colors.bgInput,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    color: Colors.textWhite,
    fontSize: FontSize.sm,
    marginBottom: Spacing.md,
  },
  userItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border },
  userName: { color: Colors.textWhite, fontSize: FontSize.sm, fontFamily: Fonts.inter.semiBold },
  userEmail: { color: Colors.textMuted, fontSize: FontSize.xs, fontFamily: Fonts.inter.regular, marginTop: 2 },
  emptyUsersText: { color: Colors.textMuted, fontSize: FontSize.sm, textAlign: 'center', marginVertical: Spacing.xl },
  previewOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center', padding: Spacing.lg },
  previewClose: { position: 'absolute', top: 48, right: 20, zIndex: 10 },
  previewFull: { width: '100%', height: '80%' },
  rejectCard: { width: '100%', backgroundColor: Colors.bgCard, borderRadius: Radius.lg, padding: Spacing.xl, borderWidth: 1, borderColor: Colors.border },
});

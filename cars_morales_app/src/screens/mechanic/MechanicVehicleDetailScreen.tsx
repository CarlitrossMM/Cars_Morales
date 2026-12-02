import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
  TextInput,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { Ionicons } from '@expo/vector-icons';
import { MechanicStackParamList } from '../../navigation/types';
import { Colors, FontSize, Fonts, Radius, Spacing, Shadows } from '../../theme';
import { useAuth } from '../../context/AuthContext';
import { Vehicle, VehicleEvidenceMetadata } from '../../types/vehicle';
import {
  fetchVehicleById,
  getVehicleEvidence,
  getEvidenceImageUrl,
  uploadVehicleEvidence,
  deleteVehicleEvidence,
  updateVehicleStatus,
  updateVehicleNotes,
  updateVehicleQuote,
} from '../../services/vehicleService';
import { getStatusDisplay, isPendingAdminApproval, isReadyForDelivery } from '../../constants/repairStatus';
import { OfflineSyncBanner } from '../../components/OfflineSyncBanner';
import { OfflineSyncItem, subscribeOfflineSync } from '../../services/offlineSyncService';
import { borrarArchivoTemporal } from '../../utils/borrarArchivoTemporal';

type RouteProps = RouteProp<MechanicStackParamList, 'MechanicVehicleDetail'>;
type NavProps = StackNavigationProp<MechanicStackParamList, 'MechanicVehicleDetail'>;

interface Props {
  route: RouteProps;
  navigation: NavProps;
}

const MECHANIC_STATUS_OPTIONS = [
  { key: 'En diagnóstico', label: 'En diagnóstico', icon: 'search' as const, color: Colors.accentLight },
  { key: 'Hojalatería', label: 'Hojalatería', icon: 'hammer' as const, color: Colors.goldLight },
  { key: 'Pintura', label: 'Pintura', icon: 'color-palette' as const, color: Colors.statusPaint },
  { key: 'Reparando', label: 'Reparando', icon: 'build' as const, color: Colors.goldLight },
];

export default function MechanicVehicleDetailScreen({ route }: Props) {
  const { user } = useAuth();
  const initialVehicle = route.params?.vehicle;
  const vehicleId = route.params?.vehicleId ?? initialVehicle?.id;

  const [vehicle, setVehicle] = useState<Vehicle | null>(initialVehicle || null);
  const [evidences, setEvidences] = useState<VehicleEvidenceMetadata[]>([]);
  const [loading, setLoading] = useState(!initialVehicle);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);
  const [savingQuote, setSavingQuote] = useState(false);

  const [repairNotes, setRepairNotes] = useState(initialVehicle?.repairNotes || '');
  const [quoteDetails, setQuoteDetails] = useState(initialVehicle?.quoteDetails || '');
  const [photoDescription, setPhotoDescription] = useState('');
  const [photoTipo, setPhotoTipo] = useState<'RECEPCION_DANOS' | 'REPARACION' | 'ENTREGA'>('REPARACION');

  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [syncQueue, setSyncQueue] = useState<OfflineSyncItem[]>([]);

  useEffect(() => {
    return subscribeOfflineSync((state) => setSyncQueue(state.queue));
  }, []);

  const loadData = useCallback(async () => {
    if (!vehicleId) return;
    try {
      const [vehData, evList] = await Promise.all([
        fetchVehicleById(vehicleId),
        getVehicleEvidence(vehicleId).catch(() => []),
      ]);
      if (vehData) {
        setVehicle(vehData);
        setRepairNotes(vehData.repairNotes || '');
        setQuoteDetails(vehData.quoteDetails || '');
      }
      setEvidences(evList);
    } catch {
      // keep cached data
    } finally {
      setLoading(false);
    }
  }, [vehicleId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const showTimedBanner = (msg: string) => {
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner(null), 4000);
  };

  const handleUpdateStatus = async (newStatus: string) => {
    if (!vehicle || isUpdatingStatus) return;
    setIsUpdatingStatus(true);
    try {
      const updated = await updateVehicleStatus(vehicle.id, newStatus, {
        role: 'MECHANIC',
        name: user?.name || 'Mecánico de taller',
      });
      setVehicle(updated);
      if (isPendingAdminApproval(updated.repairStatus)) {
        showTimedBanner('Enviado a validación del Administrador. El cliente será notificado al aprobar.');
      } else {
        showTimedBanner(`Estado actualizado a: ${getStatusDisplay(updated.repairStatus).label}`);
      }
    } catch (err: any) {
      if (err?.queuedOffline) {
        const nextStatus = err.optimisticStatus || newStatus;
        setVehicle((prev) => (prev ? { ...prev, repairStatus: nextStatus } : prev));
        showTimedBanner('Sin conexión: cambio guardado en cola offline (Pendiente de sincronizar).');
      } else {
        Alert.alert('Error', err?.response?.data?.message || 'No se pudo actualizar el estado.');
      }
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!vehicle || savingNotes) return;
    setSavingNotes(true);
    try {
      const updated = await updateVehicleNotes(vehicle.id, repairNotes.trim());
      setVehicle(updated);
      showTimedBanner('Observaciones técnicas guardadas en la base de datos.');
    } catch (err: any) {
      if (err?.queuedOffline) {
        setVehicle((prev) => (prev ? { ...prev, repairNotes: repairNotes.trim() } : prev));
        showTimedBanner('Sin conexión: observaciones guardadas en cola offline.');
      } else {
        Alert.alert('Error', 'No se pudieron guardar las observaciones.');
      }
    } finally {
      setSavingNotes(false);
    }
  };

  const handleSaveQuote = async () => {
    if (!vehicle || savingQuote) return;
    setSavingQuote(true);
    try {
      const updated = await updateVehicleQuote(vehicle.id, quoteDetails.trim());
      setVehicle(updated);
      showTimedBanner('Cotización actualizada correctamente.');
    } catch (err: any) {
      if (err?.queuedOffline) {
        setVehicle((prev) => (prev ? { ...prev, quoteDetails: quoteDetails.trim() } : prev));
        showTimedBanner('Sin conexión: cotización guardada en cola offline.');
      } else {
        Alert.alert('Error', 'No se pudo actualizar la cotización.');
      }
    } finally {
      setSavingQuote(false);
    }
  };

  const processAndUploadPhoto = async (rawUri: string) => {
    if (!vehicle) return;
    setIsUploading(true);
    let manipulatedUri: string | null = null;
    try {
      const manipResult = await ImageManipulator.manipulateAsync(
        rawUri,
        [{ resize: { width: 1280 } }],
        { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
      );
      manipulatedUri = manipResult.uri;

      await uploadVehicleEvidence(vehicle.id, manipulatedUri, {
        tipo: photoTipo,
        description: photoDescription.trim() || undefined,
        uploadedBy: user?.name || 'Mecánico',
      });

      setPhotoDescription('');
      await loadData();
      showTimedBanner('Fotografía guardada en PostgreSQL correctamente.');
    } catch (err: any) {
      if (err?.queuedOffline) {
        setPhotoDescription('');
        showTimedBanner('Sin conexión: foto guardada localmente (Pendiente de sincronizar).');
      } else {
        Alert.alert('Error al subir foto', err?.response?.data?.message || 'No se pudo adjuntar la evidencia.');
      }
    } finally {
      await borrarArchivoTemporal(rawUri);
      if (manipulatedUri) await borrarArchivoTemporal(manipulatedUri);
      setIsUploading(false);
    }
  };

  const handleCaptureCamera = async () => {
    if (isUploading) return;
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permiso requerido', 'Autoriza la cámara para tomar fotografías de evidencia.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
      allowsEditing: false,
    });
    if (!result.canceled && result.assets?.[0]?.uri) {
      await processAndUploadPhoto(result.assets[0].uri);
    }
  };

  const handlePickGallery = async () => {
    if (isUploading) return;
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permiso requerido', 'Autoriza acceso a imágenes para seleccionar una fotografía.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!result.canceled && result.assets?.[0]?.uri) {
      await processAndUploadPhoto(result.assets[0].uri);
    }
  };

  const handleDeleteEvidence = (evidenceId: number) => {
    if (!vehicle) return;
    Alert.alert('Eliminar evidencia', '¿Deseas eliminar esta fotografía de la base de datos?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteVehicleEvidence(vehicle.id, evidenceId);
            await loadData();
          } catch {
            Alert.alert('Error', 'No se pudo eliminar la evidencia (requiere conexión).');
          }
        },
      },
    ]);
  };

  if (loading && !vehicle) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.gold} />
        <Text style={styles.loadingText}>Cargando vehículo...</Text>
      </View>
    );
  }

  if (!vehicle) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.loadingText}>Vehículo no encontrado.</Text>
      </View>
    );
  }

  const statusInfo = getStatusDisplay(vehicle.repairStatus);
  const pendingUploads = syncQueue.filter(
    (q) => q.type === 'UPLOAD_EVIDENCE' && String(q.vehicleId) === String(vehicle.id)
  );
  const ownerDisplay = vehicle.user?.name || vehicle.ownerName || 'Cliente de paso';

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <OfflineSyncBanner vehicleId={vehicle.id} onSynced={loadData} />

      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {statusBanner && (
          <View style={styles.statusSuccessBanner}>
            <Ionicons name="checkmark-circle" size={20} color={Colors.bgSection} style={{ marginRight: 8 }} />
            <Text style={styles.statusSuccessText}>{statusBanner}</Text>
          </View>
        )}

        {/* Ficha del Vehículo */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.plateBadge}>
              <Text style={styles.plateText}>{vehicle.plate}</Text>
            </View>
            <View style={[styles.statusBadge, { borderColor: statusInfo.color }]}>
              <View style={[styles.statusDot, { backgroundColor: statusInfo.color }]} />
              <Text style={[styles.statusText, { color: statusInfo.color }]}>{statusInfo.label}</Text>
            </View>
          </View>

          <Text style={styles.modelText}>{vehicle.model}</Text>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Propietario:</Text>
            <Text style={styles.infoVal}>{ownerDisplay}</Text>
          </View>
        </View>

        {/* Gestor de Estados en Bahía */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>GESTOR DE ESTADOS EN BAHÍA</Text>
          <Text style={styles.sectionSub}>
            Actualiza el avance. Al marcar como Listo, se notificará únicamente al Administrador para su validación final.
          </Text>

          <View style={styles.statusButtonGroup}>
            {MECHANIC_STATUS_OPTIONS.map((opt) => {
              const isSelected = vehicle.repairStatus === opt.key;
              return (
                <TouchableOpacity
                  key={opt.key}
                  style={[
                    styles.btnStatusOption,
                    isSelected && { borderColor: opt.color, backgroundColor: 'rgba(255,255,255,0.06)' },
                    isUpdatingStatus && { opacity: 0.6 },
                  ]}
                  activeOpacity={0.8}
                  disabled={isUpdatingStatus}
                  onPress={() => handleUpdateStatus(opt.key)}
                >
                  <Ionicons name={opt.icon} size={18} color={opt.color} style={{ marginRight: 10 }} />
                  <Text style={[styles.btnStatusText, isSelected && { color: opt.color, fontFamily: Fonts.inter.semiBold }]}>
                    {opt.label}
                  </Text>
                  {isSelected && (
                    <Ionicons name="checkmark-circle" size={18} color={opt.color} style={{ marginLeft: 'auto' }} />
                  )}
                </TouchableOpacity>
              );
            })}

            {/* Botón Crítico: Marcar Listo para Validación del Admin */}
            <TouchableOpacity
              style={[
                styles.btnReadyValidation,
                isPendingAdminApproval(vehicle.repairStatus) && styles.btnReadyValidationActive,
                (isUpdatingStatus || isReadyForDelivery(vehicle.repairStatus)) && { opacity: 0.7 },
              ]}
              activeOpacity={0.85}
              disabled={isUpdatingStatus || isReadyForDelivery(vehicle.repairStatus)}
              onPress={() => handleUpdateStatus('PENDING_ADMIN_APPROVAL')}
            >
              <Ionicons name="shield-checkmark" size={20} color={Colors.bgSection} style={{ marginRight: 8 }} />
              <Text style={styles.btnReadyValidationText}>
                {isReadyForDelivery(vehicle.repairStatus)
                  ? 'Aprobado por Administrador (Listo)'
                  : isPendingAdminApproval(vehicle.repairStatus)
                  ? 'En espera de validación Admin'
                  : 'Marcar Listo (Validación Admin)'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Observaciones de Reparación */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>OBSERVACIONES TÉCNICAS</Text>
          <TextInput
            style={styles.textArea}
            multiline
            numberOfLines={3}
            placeholder="Describe reparaciones realizadas, refacciones cambiadas o detalles técnicos..."
            placeholderTextColor={Colors.textMuted}
            value={repairNotes}
            onChangeText={setRepairNotes}
          />
          <TouchableOpacity
            style={[styles.btnSaveSmall, savingNotes && { opacity: 0.6 }]}
            onPress={handleSaveNotes}
            disabled={savingNotes}
          >
            {savingNotes ? (
              <ActivityIndicator size="small" color={Colors.bgSection} />
            ) : (
              <Text style={styles.btnSaveSmallText}>Guardar Observaciones</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Detalles de Cotización */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>COTIZACIÓN / PRESUPUESTO</Text>
          <TextInput
            style={styles.textArea}
            multiline
            numberOfLines={3}
            placeholder="Conceptos, mano de obra y total estimado..."
            placeholderTextColor={Colors.textMuted}
            value={quoteDetails}
            onChangeText={setQuoteDetails}
          />
          <TouchableOpacity
            style={[styles.btnSaveSmall, savingQuote && { opacity: 0.6 }]}
            onPress={handleSaveQuote}
            disabled={savingQuote}
          >
            {savingQuote ? (
              <ActivityIndicator size="small" color={Colors.bgSection} />
            ) : (
              <Text style={styles.btnSaveSmallText}>Actualizar Cotización</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Evidencia Fotográfica Persistente */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>EVIDENCIA FOTOGRÁFICA ({evidences.length + pendingUploads.length})</Text>
          <Text style={styles.sectionSub}>
            Las fotos se almacenan en la base de datos para revisión del Administrador y el Cliente.
          </Text>

          <View style={styles.tipoChipsRow}>
            {(['RECEPCION_DANOS', 'REPARACION', 'ENTREGA'] as const).map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.tipoChip, photoTipo === t && styles.tipoChipActive]}
                onPress={() => setPhotoTipo(t)}
              >
                <Text style={[styles.tipoChipText, photoTipo === t && styles.tipoChipTextActive]}>
                  {t === 'RECEPCION_DANOS' ? 'Daños' : t === 'REPARACION' ? 'Reparación' : 'Entrega'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TextInput
            style={styles.input}
            placeholder="Descripción breve de la foto (opcional)"
            placeholderTextColor={Colors.textMuted}
            value={photoDescription}
            onChangeText={setPhotoDescription}
          />

          <View style={styles.photoActionsRow}>
            <TouchableOpacity
              style={[styles.btnPhotoPrimary, isUploading && { opacity: 0.6 }]}
              onPress={handleCaptureCamera}
              disabled={isUploading}
            >
              <Ionicons name="camera" size={18} color={Colors.bgSection} style={{ marginRight: 6 }} />
              <Text style={styles.btnPhotoPrimaryText}>
                {isUploading ? 'Subiendo...' : 'Tomar Foto'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btnPhotoSecondary, isUploading && { opacity: 0.6 }]}
              onPress={handlePickGallery}
              disabled={isUploading}
            >
              <Ionicons name="images" size={18} color={Colors.goldLight} style={{ marginRight: 6 }} />
              <Text style={styles.btnPhotoSecondaryText}>Galería</Text>
            </TouchableOpacity>
          </View>

          {/* Fotos pendientes en cola offline */}
          {pendingUploads.map((item) => (
            <View key={item.id} style={styles.evidenceCard}>
              {item.payload.localUri ? (
                <Image source={{ uri: item.payload.localUri }} style={styles.evidenceThumb} />
              ) : null}
              <View style={styles.evidenceInfo}>
                <Text style={styles.evidenceType}>{item.payload.tipo || 'REPARACION'}</Text>
                {item.payload.description ? (
                  <Text style={styles.evidenceDesc}>{item.payload.description}</Text>
                ) : null}
                <Text style={styles.pendingTag}>● Pendiente de sincronizar</Text>
              </View>
            </View>
          ))}

          {/* Fotos persistidas en PostgreSQL */}
          {evidences.length === 0 && pendingUploads.length === 0 ? (
            <View style={styles.noEvidenceBox}>
              <Ionicons name="images-outline" size={30} color={Colors.textMuted} />
              <Text style={styles.noEvidenceText}>Sin fotografías registradas aún</Text>
            </View>
          ) : (
            evidences.map((ev) => {
              const url = getEvidenceImageUrl(ev.id);
              return (
                <View key={ev.id} style={styles.evidenceCard}>
                  <TouchableOpacity onPress={() => setPreviewUrl(url)}>
                    <Image source={{ uri: url }} style={styles.evidenceThumb} />
                  </TouchableOpacity>
                  <View style={styles.evidenceInfo}>
                    <Text style={styles.evidenceType}>{ev.tipo}</Text>
                    {ev.description ? <Text style={styles.evidenceDesc}>{ev.description}</Text> : null}
                    <Text style={styles.evidenceTime}>
                      {new Date(ev.uploadedAt).toLocaleString()}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => handleDeleteEvidence(ev.id)} style={styles.deleteEvBtn}>
                    <Ionicons name="trash-outline" size={18} color={Colors.danger} />
                  </TouchableOpacity>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      <Modal visible={Boolean(previewUrl)} transparent animationType="fade" onRequestClose={() => setPreviewUrl(null)}>
        <View style={styles.previewOverlay}>
          <TouchableOpacity style={styles.previewClose} onPress={() => setPreviewUrl(null)}>
            <Ionicons name="close-circle" size={34} color={Colors.textWhite} />
          </TouchableOpacity>
          {previewUrl && <Image source={{ uri: previewUrl }} style={styles.previewFull} resizeMode="contain" />}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgBody },
  content: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.md, paddingBottom: Spacing['3xl'] },
  centerContainer: { flex: 1, backgroundColor: Colors.bgBody, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: Colors.textLight, marginTop: Spacing.md, fontSize: FontSize.sm, fontFamily: Fonts.inter.regular },
  statusSuccessBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.success,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.card,
  },
  statusSuccessText: { color: Colors.bgSection, fontSize: FontSize.xs, fontFamily: Fonts.outfit.bold, flex: 1 },
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    ...Shadows.card,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.sm },
  plateBadge: {
    backgroundColor: Colors.bgElevated,
    borderWidth: 2,
    borderColor: Colors.gold,
    paddingHorizontal: Spacing.md,
    paddingVertical: 3,
    borderRadius: Radius.sm,
  },
  plateText: { color: Colors.goldLight, fontFamily: Fonts.outfit.bold, fontSize: FontSize.base, letterSpacing: 2 },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  statusDot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  statusText: { fontSize: FontSize.xs, fontFamily: Fonts.inter.medium },
  modelText: { color: Colors.textWhite, fontSize: FontSize.lg, fontFamily: Fonts.outfit.bold, marginTop: Spacing.sm },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: Spacing.sm },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between' },
  infoLabel: { color: Colors.textMuted, fontSize: FontSize.xs, fontFamily: Fonts.inter.regular },
  infoVal: { color: Colors.textLight, fontSize: FontSize.xs, fontFamily: Fonts.inter.medium },
  sectionTitle: { color: Colors.textMuted, fontSize: FontSize.xs, fontFamily: Fonts.outfit.bold, letterSpacing: 0.8, marginBottom: 4 },
  sectionSub: { color: Colors.textMuted, fontSize: FontSize.xs, fontFamily: Fonts.inter.regular, marginBottom: Spacing.md, lineHeight: 17 },
  statusButtonGroup: { gap: Spacing.xs },
  btnStatusOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  btnStatusText: { color: Colors.textLight, fontSize: FontSize.sm, fontFamily: Fonts.inter.regular },
  btnReadyValidation: {
    marginTop: Spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.gold,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    ...Shadows.gold,
  },
  btnReadyValidationActive: { backgroundColor: Colors.goldLight },
  btnReadyValidationText: { color: Colors.bgSection, fontSize: FontSize.sm, fontFamily: Fonts.outfit.bold },
  textArea: {
    backgroundColor: Colors.bgInput,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.md,
    color: Colors.textWhite,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.regular,
    minHeight: 84,
    textAlignVertical: 'top',
    marginTop: Spacing.xs,
  },
  input: {
    backgroundColor: Colors.bgInput,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    color: Colors.textWhite,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.regular,
    marginBottom: Spacing.sm,
  },
  btnSaveSmall: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.gold,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  btnSaveSmallText: { color: Colors.bgSection, fontSize: FontSize.xs, fontFamily: Fonts.outfit.bold },
  tipoChipsRow: { flexDirection: 'row', gap: Spacing.xs, marginBottom: Spacing.sm },
  tipoChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.xs,
    borderRadius: Radius.md,
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tipoChipActive: { borderColor: Colors.gold, backgroundColor: 'rgba(212,160,23,0.18)' },
  tipoChipText: { color: Colors.textMuted, fontSize: FontSize.xs, fontFamily: Fonts.inter.medium },
  tipoChipTextActive: { color: Colors.goldLight, fontFamily: Fonts.inter.semiBold },
  photoActionsRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  btnPhotoPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.gold,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
  },
  btnPhotoPrimaryText: { color: Colors.bgSection, fontSize: FontSize.sm, fontFamily: Fonts.outfit.bold },
  btnPhotoSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.borderGold,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
  },
  btnPhotoSecondaryText: { color: Colors.goldLight, fontSize: FontSize.sm, fontFamily: Fonts.outfit.bold },
  evidenceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgElevated,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  evidenceThumb: { width: 64, height: 64, borderRadius: Radius.sm, backgroundColor: Colors.bgBody },
  evidenceInfo: { flex: 1, marginLeft: Spacing.md },
  evidenceType: { color: Colors.goldLight, fontSize: FontSize.xs, fontFamily: Fonts.outfit.bold },
  evidenceDesc: { color: Colors.textWhite, fontSize: FontSize.xs, fontFamily: Fonts.inter.regular, marginTop: 2 },
  evidenceTime: { color: Colors.textMuted, fontSize: 11, fontFamily: Fonts.inter.regular, marginTop: 2 },
  pendingTag: { color: Colors.gold, fontSize: 11, fontFamily: Fonts.inter.semiBold, marginTop: 3 },
  deleteEvBtn: { padding: Spacing.sm },
  noEvidenceBox: { alignItems: 'center', paddingVertical: Spacing.lg },
  noEvidenceText: { color: Colors.textMuted, fontSize: FontSize.xs, marginTop: Spacing.xs },
  previewOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  previewClose: { position: 'absolute', top: 48, right: 20, zIndex: 10 },
  previewFull: { width: '100%', height: '80%' },
});

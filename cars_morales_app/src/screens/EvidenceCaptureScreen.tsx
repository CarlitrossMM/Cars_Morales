import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImageManipulator from 'expo-image-manipulator';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { VehicleStackParamList } from '../navigation/types';
import { Colors, FontSize, Fonts, Radius, Spacing, Shadows } from '../theme';
import { uploadVehicleEvidence } from '../services/vehicleService';
import { useAuth } from '../context/AuthContext';
import { borrarArchivoTemporal } from '../utils/borrarArchivoTemporal';

type EvidenceCaptureRouteProp = RouteProp<
  VehicleStackParamList,
  'EvidenceCapture'
>;

type EvidenceCaptureNavProp = StackNavigationProp<
  VehicleStackParamList,
  'EvidenceCapture'
>;

interface Props {
  route: EvidenceCaptureRouteProp;
  navigation: EvidenceCaptureNavProp;
}

const EVIDENCE_TYPES = [
  { key: 'RECEPCION_DANOS', label: 'Recepción / Daños' },
  { key: 'REPARACION', label: 'Proceso de Reparación' },
  { key: 'ENTREGA', label: 'Entrega Final' },
];

export default function EvidenceCaptureScreen({ route, navigation }: Props) {
  const { user } = useAuth();
  const { vehicleId } = route.params;
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);

  const [selectedTipo, setSelectedTipo] = useState<string>('RECEPCION_DANOS');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [capturing, setCapturing] = useState(false);
  const [uploading, setUploading] = useState(false);

  if (!permission) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.gold} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="camera-outline" size={56} color={Colors.gold} />
        <Text style={styles.permTitle}>ACCESO A CÁMARA REQUERIDO</Text>
        <Text style={styles.permDesc}>
          Se requiere autorización para capturar evidencia fotográfica de la unidad en taller.
        </Text>
        <TouchableOpacity style={styles.btnPerm} onPress={requestPermission}>
          <Text style={styles.btnPermText}>CONCEDER PERMISO</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleTakePhoto = async () => {
    if (!cameraRef.current || capturing) return;

    try {
      setCapturing(true);
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        skipProcessing: false,
      });

      if (photo && photo.uri) {
        setPhotoUri(photo.uri);
      }
    } catch (error) {
      Alert.alert('Error', 'No fue posible capturar la foto.');
    } finally {
      setCapturing(false);
    }
  };

  const handleRetake = async () => {
    if (photoUri) {
      await borrarArchivoTemporal(photoUri);
      setPhotoUri(null);
    }
  };

  const handleUpload = async () => {
    if (!photoUri) return;

    setUploading(true);
    let manipulatedUri: string | null = null;

    try {
      // 1. Redimensionar y comprimir con ImageManipulator (ancho máx 1280px, quality 0.7)
      const manipResult = await ImageManipulator.manipulateAsync(
        photoUri,
        [{ resize: { width: 1280 } }],
        { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
      );
      manipulatedUri = manipResult.uri;

      // 2. Subir vía vehicleService (con soporte de cola offline automática)
      await uploadVehicleEvidence(vehicleId, manipulatedUri, {
        tipo: selectedTipo,
        uploadedBy: user?.name || 'Personal de Taller',
      });

      Alert.alert(
        'Evidencia Guardada',
        'La fotografía fue enviada y almacenada en la base de datos con éxito.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (err: any) {
      if (err?.queuedOffline) {
        Alert.alert(
          'Guardado en Modo Offline',
          'Sin conexión a internet. La fotografía quedó en la cola local (Pendiente de sincronizar) y se enviará automáticamente al volver la red.',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      } else {
        Alert.alert(
          'Error de Carga',
          err.response?.data?.message || 'No se pudo subir la fotografía al servidor.'
        );
      }
    } finally {
      // 4. Purgar archivos temporales (original y manipulado) en bloque finally
      await borrarArchivoTemporal(photoUri);
      if (manipulatedUri) {
        await borrarArchivoTemporal(manipulatedUri);
      }
      setPhotoUri(null);
      setUploading(false);
    }
  };

  return (
    <View style={styles.container}>
      {photoUri ? (
        <View style={styles.previewContainer}>
          <Image source={{ uri: photoUri }} style={styles.previewImage} resizeMode="cover" />

          {/* Selector de Tipo */}
          <View style={styles.tipoContainer}>
            <Text style={styles.tipoLabel}>Tipo de Evidencia:</Text>
            <View style={styles.tipoRow}>
              {EVIDENCE_TYPES.map((t) => (
                <TouchableOpacity
                  key={t.key}
                  style={[
                    styles.tipoChip,
                    selectedTipo === t.key && styles.tipoChipActive,
                  ]}
                  onPress={() => setSelectedTipo(t.key)}
                >
                  <Text
                    style={[
                      styles.tipoChipText,
                      selectedTipo === t.key && styles.tipoChipTextActive,
                    ]}
                  >
                    {t.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Botones de acción */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.btnSecondary}
              onPress={handleRetake}
              disabled={uploading}
            >
              <Ionicons name="refresh" size={18} color={Colors.textWhite} style={{ marginRight: 6 }} />
              <Text style={styles.btnSecondaryText}>REPETIR</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btnPrimary, uploading && styles.btnDisabled]}
              onPress={handleUpload}
              disabled={uploading}
            >
              {uploading ? (
                <ActivityIndicator color={Colors.bgSection} />
              ) : (
                <>
                  <Ionicons name="cloud-upload" size={18} color={Colors.bgSection} style={{ marginRight: 6 }} />
                  <Text style={styles.btnPrimaryText}>SUBIR A BD</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <CameraView style={styles.camera} ref={cameraRef}>
          <View style={styles.cameraOverlay}>
            <View style={styles.guideFrame} />
            <TouchableOpacity
              style={styles.captureBtn}
              onPress={handleTakePhoto}
              disabled={capturing}
              activeOpacity={0.8}
            >
              {capturing ? (
                <ActivityIndicator color={Colors.gold} />
              ) : (
                <View style={styles.captureInnerCircle} />
              )}
            </TouchableOpacity>
          </View>
        </CameraView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgBody,
  },
  centerContainer: {
    flex: 1,
    backgroundColor: Colors.bgBody,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  permTitle: {
    color: Colors.gold,
    fontSize: FontSize.lg,
    fontFamily: Fonts.outfit.bold,
    marginTop: Spacing.md,
  },
  permDesc: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.regular,
    textAlign: 'center',
    marginTop: Spacing.xs,
    marginBottom: Spacing.xl,
    maxWidth: 280,
  },
  btnPerm: {
    backgroundColor: Colors.gold,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
  },
  btnPermText: {
    color: Colors.bgSection,
    fontSize: FontSize.sm,
    fontFamily: Fonts.outfit.bold,
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing['2xl'],
  },
  guideFrame: {
    width: '85%',
    height: '60%',
    borderWidth: 2,
    borderColor: 'rgba(212, 160, 23, 0.6)',
    borderRadius: Radius.lg,
    borderStyle: 'dashed',
    marginTop: Spacing.xl,
  },
  captureBtn: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: Colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  captureInnerCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.textWhite,
  },
  previewContainer: {
    flex: 1,
    justifyContent: 'space-between',
    padding: Spacing.lg,
  },
  previewImage: {
    width: '100%',
    height: '65%',
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tipoContainer: {
    marginVertical: Spacing.sm,
  },
  tipoLabel: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.medium,
    marginBottom: Spacing.xs,
  },
  tipoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tipoChip: {
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    marginRight: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  tipoChipActive: {
    borderColor: Colors.gold,
    backgroundColor: 'rgba(212, 160, 23, 0.15)',
  },
  tipoChipText: {
    color: Colors.textLight,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.regular,
  },
  tipoChipTextActive: {
    color: Colors.goldLight,
    fontFamily: Fonts.inter.semiBold,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  btnSecondary: {
    width: '45%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
  },
  btnSecondaryText: {
    color: Colors.textWhite,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.semiBold,
  },
  btnPrimary: {
    width: '50%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.gold,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    ...Shadows.gold,
  },
  btnPrimaryText: {
    color: Colors.bgSection,
    fontSize: FontSize.sm,
    fontFamily: Fonts.outfit.bold,
  },
  btnDisabled: {
    opacity: 0.6,
  },
});

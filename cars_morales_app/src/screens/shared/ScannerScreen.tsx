import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Modal,
  Vibration,
  KeyboardAvoidingView,
  Platform,
  AppState,
  AppStateStatus,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useIsFocused } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import TextRecognition from '@react-native-ml-kit/text-recognition';
import { Colors, FontSize, Fonts, Radius, Spacing, Shadows } from '../../theme';
import {
  validarPlaca,
  normalizarPlaca,
  claveBusqueda,
} from '../../utils/validarPlaca';
import {
  selectOptimalCameraPictureSize,
  recognizePlateFromImageUri,
} from '../../utils/scannerCamera';
import { borrarArchivoTemporal } from '../../utils/borrarArchivoTemporal';
import { getCachedVehicles, fetchVehiclesFromApi } from '../../services/vehicleService';
import { Vehicle } from '../../types/vehicle';

interface Props {
  navigation: any;
}

interface BufferEntry {
  placa: string;
  count: number;
  lastTimestamp: number;
}

export default function ScannerScreen({ navigation }: Props) {
  const isFocused = useIsFocused();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);

  // AppState (activo / segundo plano)
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');

  // Estados de control del hardware
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [pictureSize, setPictureSize] = useState<string | undefined>(undefined);
  const [confirmedPlate, setConfirmedPlate] = useState<string | null>(null);
  const [isConfirmedActive, setIsConfirmedActive] = useState(false);
  const knownPlatesMapRef = useRef<Map<string, string>>(new Map());

  // Panel inferior y modal de confirmación
  const [detectedInput, setDetectedInput] = useState('');
  const [isManualModalVisible, setIsManualModalVisible] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const [manualError, setManualError] = useState('');
  const [isProcessingContinue, setIsProcessingContinue] = useState(false);

  // Debug overlay (T-08.0 spike)
  const [debugVisible, setDebugVisible] = useState(false);
  const [debugStats, setDebugStats] = useState({
    rawText: '',
    cycleMs: 0,
    totalFrames: 0,
    errorsCount: 0,
  });

  // Native module error
  const [nativeModuleError, setNativeModuleError] = useState<string | null>(null);

  // Búfer de confirmación (3 lecturas idénticas en <= 5s)
  const bufferRef = useRef<BufferEntry>({
    placa: '',
    count: 0,
    lastTimestamp: 0,
  });

  // Token de cancelación y control de ciclo
  const scanTokenRef = useRef(0);
  const isScanningRef = useRef(false);
  const unmountedRef = useRef(false);
  const nextTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Condición estricta de cámara activa
  const isCameraMounted =
    isFocused &&
    appActive &&
    !isManualModalVisible &&
    confirmedPlate === null &&
    !nativeModuleError;

  // Escuchar ciclo de vida de la aplicación
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      setAppActive(nextState === 'active');
      if (nextState !== 'active') {
        setTorchEnabled(false);
      }
    });
    return () => {
      subscription.remove();
    };
  }, []);

  // Parar bucle y apagar linterna cuando la cámara se desmonta o pierde foco/modal
  useEffect(() => {
    if (!isCameraMounted) {
      scanTokenRef.current += 1; // Invalida cualquier callback o frame en vuelo
      if (nextTimerRef.current) {
        clearTimeout(nextTimerRef.current);
        nextTimerRef.current = null;
      }
      setIsCameraReady(false);
      setTorchEnabled(false);
    }
  }, [isCameraMounted]);

  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
      scanTokenRef.current += 1;
      if (nextTimerRef.current) {
        clearTimeout(nextTimerRef.current);
      }
    };
  }, []);

  // Pre-cargar placas registradas en taller para reconocimiento instantáneo
  useEffect(() => {
    let active = true;
    (async () => {
      const populate = (list: Vehicle[]) => {
        const map = new Map<string, string>();
        for (const v of list) {
          if (v.plate) map.set(claveBusqueda(v.plate), v.plate);
        }
        knownPlatesMapRef.current = map;
      };
      const cached = await getCachedVehicles();
      if (active && cached) populate(cached);
      try {
        const fresh = await fetchVehiclesFromApi();
        if (active && fresh) populate(fresh);
      } catch {
        // continuar con caché
      }
    })();
    return () => { active = false; };
  }, []);

  // Solicitar permisos de cámara
  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  // Proceso secuencial de OCR continuo optimizado
  const processFrame = useCallback(async () => {
    const currentToken = scanTokenRef.current;

    if (
      !isCameraMounted ||
      !isCameraReady ||
      !cameraRef.current ||
      isScanningRef.current ||
      unmountedRef.current
    ) {
      return;
    }

    isScanningRef.current = true;
    const startCycle = Date.now();
    let snapshotUri: string | null = null;
    let nextDelay = 120;

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.45,
        shutterSound: false,
        exif: false,
      });

      if (currentToken !== scanTokenRef.current || unmountedRef.current) {
        if (photo?.uri) await borrarArchivoTemporal(photo.uri);
        return;
      }

      if (!photo || !photo.uri) {
        return;
      }
      snapshotUri = photo.uri;

      const { rawText, extracted, nativeUnavailable } = await recognizePlateFromImageUri(
        snapshotUri,
        knownPlatesMapRef.current
      );

      if (nativeUnavailable) {
        setNativeModuleError('Módulo OCR no incluido en esta compilación: reconstruye el APK');
        return;
      }

      if (currentToken !== scanTokenRef.current || unmountedRef.current) {
        return;
      }

      const cycleMs = Date.now() - startCycle;

      setDebugStats((prev) => ({
        ...prev,
        rawText: rawText.replace(/\n/g, ' | ').slice(0, 80),
        cycleMs,
        totalFrames: prev.totalFrames + 1,
      }));

      if (!rawText.trim()) {
        nextDelay = 350;
      } else {
        if (extracted && extracted.placa) {
          setDetectedInput(extracted.placa);
          const isKnown = knownPlatesMapRef.current.has(extracted.clave);

          if (isKnown) {
            Vibration.vibrate(80);
            scanTokenRef.current += 1;
            setTorchEnabled(false);
            setConfirmedPlate(extracted.placa);
            setIsConfirmedActive(true);
            bufferRef.current = { placa: '', count: 0, lastTimestamp: 0 };
            setTimeout(() => {
              if (!unmountedRef.current) setIsConfirmedActive(false);
            }, 900);
            return;
          }

          nextDelay = 80;
          const now = Date.now();
          const currentBuffer = bufferRef.current;
          const isExpired = now - currentBuffer.lastTimestamp > 4000;

          if (currentBuffer.placa === extracted.placa && !isExpired) {
            currentBuffer.count += 1;
            currentBuffer.lastTimestamp = now;
          } else {
            currentBuffer.placa = extracted.placa;
            currentBuffer.count = 1;
            currentBuffer.lastTimestamp = now;
          }

          if (currentBuffer.count >= 2) {
            Vibration.vibrate(80);
            scanTokenRef.current += 1;
            setTorchEnabled(false);
            setConfirmedPlate(extracted.placa);
            setIsConfirmedActive(true);
            bufferRef.current = { placa: '', count: 0, lastTimestamp: 0 };
            setTimeout(() => {
              if (!unmountedRef.current) {
                setIsConfirmedActive(false);
              }
            }, 900);
            return;
          }
        } else {
          nextDelay = 250;
        }
      }
    } catch (error) {
      setDebugStats((prev) => ({ ...prev, errorsCount: prev.errorsCount + 1 }));
      nextDelay = 450;
    } finally {
      if (snapshotUri) {
        await borrarArchivoTemporal(snapshotUri);
      }
      isScanningRef.current = false;

      if (
        currentToken === scanTokenRef.current &&
        !unmountedRef.current
      ) {
        if (nextTimerRef.current) clearTimeout(nextTimerRef.current);
        nextTimerRef.current = setTimeout(() => {
          if (currentToken === scanTokenRef.current && !unmountedRef.current) {
            processFrame();
          }
        }, nextDelay);
      }
    }
  }, [isCameraMounted, isCameraReady]);

  // Disparar inicio del ciclo cuando la cámara está montada y lista
  useEffect(() => {
    if (isCameraMounted && isCameraReady) {
      const currentToken = scanTokenRef.current;
      if (nextTimerRef.current) clearTimeout(nextTimerRef.current);
      nextTimerRef.current = setTimeout(() => {
        if (currentToken === scanTokenRef.current) {
          processFrame();
        }
      }, 300);
      return () => {
        if (nextTimerRef.current) clearTimeout(nextTimerRef.current);
      };
    }
  }, [isCameraMounted, isCameraReady, processFrame]);

  // Continuar al flujo de taller (Búsqueda en Caché -> API -> Navegación)
  const handleContinueWithPlate = async (plateToProcess: string) => {
    if (!validarPlaca(plateToProcess)) {
      return;
    }
    const normalized = normalizarPlaca(plateToProcess) || plateToProcess;
    const searchKey = claveBusqueda(normalized);

    setIsProcessingContinue(true);
    try {
      // 1. Buscar en caché local
      let cached = await getCachedVehicles();
      let found: Vehicle | undefined = cached?.find(
        (v) => claveBusqueda(v.plate) === searchKey
      );

      // 2. Si no se encuentra en caché, buscar en API GET /vehicles
      if (!found) {
        const freshList = await fetchVehiclesFromApi();
        found = freshList.find((v) => claveBusqueda(v.plate) === searchKey);
      }

      // 3. Navegar según resultado
      if (found) {
        navigation.navigate('VehiclesTab', {
          screen: 'VehicleDetail',
          params: { vehicleId: found.id, plate: found.plate },
        });
      } else {
        navigation.navigate('VehiclesTab', {
          screen: 'VehicleRegister',
          params: { placa: normalized, scannedPlate: normalized },
        });
      }

      // Reset estado del escáner
      setConfirmedPlate(null);
      setDetectedInput('');
      setIsManualModalVisible(false);
    } catch (err) {
      navigation.navigate('VehiclesTab', {
        screen: 'VehicleRegister',
        params: { placa: normalized, scannedPlate: normalized },
      });
      setConfirmedPlate(null);
      setDetectedInput('');
      setIsManualModalVisible(false);
    } finally {
      setIsProcessingContinue(false);
    }
  };

  // Reanudar escaneo explícitamente desde la UI
  const handleResumeScanning = () => {
    setConfirmedPlate(null);
    setDetectedInput('');
    scanTokenRef.current += 1;
    setIsCameraReady(false);
  };

  // Apertura de modal manual
  const handleOpenManual = () => {
    setTorchEnabled(false);
    setManualInput(detectedInput || '');
    setManualError('');
    setIsManualModalVisible(true);
  };

  const handleConfirmManual = () => {
    if (!validarPlaca(manualInput)) {
      setManualError('Formato inválido. Ej.: QRO-123-A, QR-1234-A o moto H3A44S');
      return;
    }
    const normalized = normalizarPlaca(manualInput) || manualInput;
    handleContinueWithPlate(normalized);
  };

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
          Se requiere autorización para escanear y reconocer placas vehiculares con OCR.
        </Text>
        <TouchableOpacity style={styles.btnPerm} onPress={requestPermission}>
          <Text style={styles.btnPermText}>CONCEDER PERMISO</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Vista de Cámara principal o Placeholder inactivo */}
      <View style={styles.cameraContainer}>
        {nativeModuleError ? (
          <View style={styles.centerContainer}>
            <Ionicons name="alert-circle-outline" size={54} color={Colors.danger} />
            <Text style={styles.errorBannerTitle}>MÓDULO OCR NO DISPONIBLE</Text>
            <Text style={styles.errorBannerDesc}>{nativeModuleError}</Text>
          </View>
        ) : isCameraMounted ? (
          <CameraView
            style={StyleSheet.absoluteFill}
            ref={cameraRef}
            autofocus="on"
            pictureSize={pictureSize}
            enableTorch={torchEnabled}
            animateShutter={false}
            onCameraReady={async () => {
              const optimal = await selectOptimalCameraPictureSize(cameraRef.current);
              if (optimal) setPictureSize(optimal);
              setIsCameraReady(true);
            }}
          />
        ) : (
          <View style={[StyleSheet.absoluteFill, styles.inactiveCameraPlaceholder]}>
            {confirmedPlate ? (
              <View style={styles.confirmedBox}>
                <Ionicons name="checkmark-circle" size={48} color={Colors.success} />
                <Text style={styles.confirmedBoxTitle}>PLACA CONFIRMADA</Text>
                <Text style={styles.confirmedBoxPlate}>{confirmedPlate}</Text>
                <TouchableOpacity
                  style={styles.btnRescan}
                  onPress={handleResumeScanning}
                  activeOpacity={0.8}
                >
                  <Ionicons name="refresh" size={16} color={Colors.textWhite} style={{ marginRight: 6 }} />
                  <Text style={styles.btnRescanText}>Escanear otra placa</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <ActivityIndicator size="small" color={Colors.textMuted} />
            )}
          </View>
        )}

        {/* Overlay centrado persistente (Guide Frame y Linterna) */}
        <View style={styles.overlayContainer} pointerEvents="box-none">
          {/* Máscara superior */}
          <View style={styles.maskDimmed} pointerEvents="none" />

          {/* Fila central: Máscara Izq + Guide Frame + Máscara Der */}
          <View style={styles.maskMiddleRow} pointerEvents="box-none">
            <View style={styles.maskDimmed} pointerEvents="none" />

            {/* Recuadro de Placa Centrado (Aspect Ratio ~2.2) */}
            <View
              style={[
                styles.guideFrame,
                isConfirmedActive && { borderColor: Colors.success },
              ]}
              pointerEvents="none"
            >
              {/* Brackets en 4 esquinas */}
              <View
                style={[
                  styles.bracket,
                  styles.bracketTL,
                  isConfirmedActive && { borderColor: Colors.success },
                ]}
              />
              <View
                style={[
                  styles.bracket,
                  styles.bracketTR,
                  isConfirmedActive && { borderColor: Colors.success },
                ]}
              />
              <View
                style={[
                  styles.bracket,
                  styles.bracketBL,
                  isConfirmedActive && { borderColor: Colors.success },
                ]}
              />
              <View
                style={[
                  styles.bracket,
                  styles.bracketBR,
                  isConfirmedActive && { borderColor: Colors.success },
                ]}
              />
            </View>

            <View style={styles.maskDimmed} pointerEvents="none" />
          </View>

          {/* Máscara inferior con etiqueta */}
          <View style={[styles.maskDimmed, styles.maskBottomContent]} pointerEvents="box-none">
            <Text style={styles.guideLabel}>
              {isConfirmedActive
                ? '¡Placa detectada y confirmada!'
                : confirmedPlate
                ? 'Cámara en pausa (Placa confirmada)'
                : 'Encuadra la placa dentro del recuadro'}
            </Text>

            {/* Flashlight botón (solo si la cámara está montada) */}
            {isCameraMounted && (
              <TouchableOpacity
                style={[
                  styles.torchBtn,
                  torchEnabled && { backgroundColor: Colors.gold },
                ]}
                onPress={() => setTorchEnabled(!torchEnabled)}
              >
                <Ionicons
                  name={torchEnabled ? 'flash' : 'flash-outline'}
                  size={20}
                  color={torchEnabled ? Colors.bgSection : Colors.textWhite}
                />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Debug Overlay activable con long-press en header */}
        {debugVisible && (
          <View style={styles.debugPanel}>
            <Text style={styles.debugText}>Último OCR: {debugStats.rawText || '(vacío)'}</Text>
            <Text style={styles.debugText}>
              Ciclo: {debugStats.cycleMs} ms | Frames: {debugStats.totalFrames} | Errs:{' '}
              {debugStats.errorsCount}
            </Text>
          </View>
        )}
      </View>

      {/* Panel Inferior Compacto */}
      <View style={styles.bottomPanel}>
        <View style={styles.panelHeaderRow}>
          <TouchableOpacity
            onLongPress={() => setDebugVisible(!debugVisible)}
            delayLongPress={600}
            activeOpacity={0.7}
          >
            <Text style={styles.panelTitle}>PLACA RECONOCIDA</Text>
          </TouchableOpacity>
          {isProcessingContinue && <ActivityIndicator size="small" color={Colors.gold} />}
        </View>

        <TextInput
          style={styles.plateInput}
          placeholder="QRO-123-A"
          placeholderTextColor={Colors.textMuted}
          value={detectedInput}
          onChangeText={(val) => setDetectedInput(val.toUpperCase())}
          autoCapitalize="characters"
        />

        <View style={styles.panelButtonsRow}>
          <TouchableOpacity
            style={styles.btnSecondary}
            onPress={handleOpenManual}
            disabled={isProcessingContinue}
          >
            <Text style={styles.btnSecondaryText}>Escribir manualmente</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.btnPrimary,
              (!validarPlaca(detectedInput) || isProcessingContinue) && styles.btnDisabled,
            ]}
            onPress={() => handleContinueWithPlate(detectedInput)}
            disabled={!validarPlaca(detectedInput) || isProcessingContinue}
          >
            <Text style={styles.btnPrimaryText}>Continuar</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Modal Entrada Manual */}
      <Modal
        visible={isManualModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsManualModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Ingreso Manual de Placa</Text>
              <TouchableOpacity onPress={() => setIsManualModalVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.textLight} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSubtitle}>
              Escribe las placas del vehículo (Auto XXX-111-X / XX-1111-X o Moto 6 caracteres):
            </Text>

            <TextInput
              style={[styles.modalInput, manualError ? styles.inputError : null]}
              placeholder="ej. QRO-123-A o H3A44S"
              placeholderTextColor={Colors.textMuted}
              value={manualInput}
              onChangeText={(text) => {
                setManualInput(text.toUpperCase());
                if (manualError) setManualError('');
              }}
              autoCapitalize="characters"
              autoFocus
            />

            {manualError ? <Text style={styles.errorText}>{manualError}</Text> : null}

            <View style={styles.modalActionsRow}>
              <TouchableOpacity
                style={styles.btnModalCancel}
                onPress={() => setIsManualModalVisible(false)}
              >
                <Text style={styles.btnModalCancelText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.btnModalConfirm,
                  !validarPlaca(manualInput) && styles.btnDisabled,
                ]}
                onPress={handleConfirmManual}
                disabled={!validarPlaca(manualInput)}
              >
                <Text style={styles.btnModalConfirmText}>Continuar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgBody,
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
    backgroundColor: Colors.bgBody,
  },
  inactiveCameraPlaceholder: {
    backgroundColor: Colors.bgBody,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmedBox: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    zIndex: 10,
  },
  confirmedBoxTitle: {
    color: Colors.success,
    fontSize: FontSize.xs,
    fontFamily: Fonts.outfit.semiBold,
    letterSpacing: 1.5,
    marginTop: Spacing.sm,
  },
  confirmedBoxPlate: {
    color: Colors.goldLight,
    fontSize: FontSize['2xl'],
    fontFamily: Fonts.outfit.bold,
    letterSpacing: 2,
    marginTop: Spacing.xs,
  },
  btnRescan: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    marginTop: Spacing.lg,
  },
  btnRescanText: {
    color: Colors.textWhite,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.medium,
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
  errorBannerTitle: {
    color: Colors.danger,
    fontSize: FontSize.base,
    fontFamily: Fonts.outfit.bold,
    marginTop: Spacing.md,
  },
  errorBannerDesc: {
    color: Colors.textLight,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.regular,
    textAlign: 'center',
    marginTop: Spacing.xs,
    maxWidth: 280,
  },
  overlayContainer: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'column',
  },
  maskDimmed: {
    flex: 1,
    backgroundColor: 'rgba(6, 10, 19, 0.65)',
  },
  maskMiddleRow: {
    flexDirection: 'row',
    height: 140,
    alignItems: 'center',
  },
  maskBottomContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  guideFrame: {
    width: '86%',
    height: 140,
    position: 'relative',
    backgroundColor: 'transparent',
    alignSelf: 'center',
  },
  bracket: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderColor: Colors.gold,
  },
  bracketTL: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
  },
  bracketTR: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
  },
  bracketBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
  },
  bracketBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
  },
  guideLabel: {
    color: Colors.textWhite,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.medium,
    marginTop: Spacing.md,
    letterSpacing: 0.5,
  },
  torchBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  debugPanel: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    padding: Spacing.sm,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.goldDark,
  },
  debugText: {
    color: Colors.goldLight,
    fontSize: 10,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  bottomPanel: {
    backgroundColor: Colors.bgCard,
    borderTopLeftRadius: Radius.lg,
    borderTopRightRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    ...Shadows.card,
  },
  panelHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  panelTitle: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontFamily: Fonts.outfit.semiBold,
    letterSpacing: 1,
  },
  plateInput: {
    backgroundColor: Colors.bgElevated,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.gold,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    color: Colors.goldLight,
    fontSize: FontSize['2xl'],
    fontFamily: Fonts.outfit.bold,
    textAlign: 'center',
    letterSpacing: 2,
    marginVertical: Spacing.sm,
  },
  panelButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
  btnSecondary: {
    width: '48%',
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSecondaryText: {
    color: Colors.textLight,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.medium,
  },
  btnPrimary: {
    width: '48%',
    backgroundColor: Colors.gold,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.gold,
  },
  btnPrimaryText: {
    color: Colors.bgSection,
    fontSize: FontSize.sm,
    fontFamily: Fonts.outfit.bold,
  },
  btnDisabled: {
    opacity: 0.45,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  modalCard: {
    width: '100%',
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    ...Shadows.card,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  modalTitle: {
    color: Colors.textWhite,
    fontSize: FontSize.lg,
    fontFamily: Fonts.outfit.bold,
  },
  modalSubtitle: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.regular,
    marginBottom: Spacing.md,
  },
  modalInput: {
    backgroundColor: Colors.bgInput,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    color: Colors.goldLight,
    fontSize: FontSize.lg,
    fontFamily: Fonts.outfit.bold,
    textAlign: 'center',
    letterSpacing: 1.5,
  },
  inputError: {
    borderColor: Colors.danger,
  },
  errorText: {
    color: Colors.danger,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.regular,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  modalActionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: Spacing.lg,
  },
  btnModalCancel: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    marginRight: Spacing.sm,
    justifyContent: 'center',
  },
  btnModalCancelText: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.medium,
  },
  btnModalConfirm: {
    backgroundColor: Colors.gold,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    justifyContent: 'center',
  },
  btnModalConfirmText: {
    color: Colors.bgSection,
    fontSize: FontSize.xs,
    fontFamily: Fonts.outfit.bold,
  },
});

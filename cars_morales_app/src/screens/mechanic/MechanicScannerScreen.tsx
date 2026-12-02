import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Vibration,
  KeyboardAvoidingView,
  Platform,
  AppState,
  AppStateStatus,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useIsFocused } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { MechanicStackParamList } from '../../navigation/types';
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

type NavigationProp = StackNavigationProp<MechanicStackParamList, 'MechanicScanner'>;

interface Props {
  navigation: NavigationProp;
}

interface BufferEntry {
  placa: string;
  count: number;
  lastTimestamp: number;
}

export default function MechanicScannerScreen({ navigation }: Props) {
  const isFocused = useIsFocused();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);

  const [appActive, setAppActive] = useState(AppState.currentState === 'active');
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [pictureSize, setPictureSize] = useState<string | undefined>(undefined);
  const [confirmedPlate, setConfirmedPlate] = useState<string | null>(null);
  const [detectedInput, setDetectedInput] = useState('');
  const [liveHint, setLiveHint] = useState('Apunta a la placa...');
  const [isSearching, setIsSearching] = useState(false);
  const [nativeModuleError, setNativeModuleError] = useState<string | null>(null);

  // Caché en memoria RAM para búsqueda en <5ms durante OCR continuo
  const vehiclesRef = useRef<Vehicle[]>([]);
  const knownPlatesMapRef = useRef<Map<string, string>>(new Map());

  const bufferRef = useRef<BufferEntry>({ placa: '', count: 0, lastTimestamp: 0 });
  const scanTokenRef = useRef(0);
  const isScanningRef = useRef(false);
  const unmountedRef = useRef(false);
  const nextTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isCameraActive =
    isFocused &&
    appActive &&
    confirmedPlate === null &&
    !nativeModuleError;

  const updateVehiclesCache = useCallback((list: Vehicle[]) => {
    vehiclesRef.current = list;
    const map = new Map<string, string>();
    for (const v of list) {
      if (v.plate) {
        map.set(claveBusqueda(v.plate), v.plate);
      }
    }
    knownPlatesMapRef.current = map;
  }, []);

  // Pre-cargar vehículos al entrar para que el escáner haga match instantáneo sin latencia de red
  useEffect(() => {
    let active = true;
    (async () => {
      const cached = await getCachedVehicles();
      if (active && cached && cached.length > 0) {
        updateVehiclesCache(cached);
      }
      try {
        const fresh = await fetchVehiclesFromApi();
        if (active && fresh) {
          updateVehiclesCache(fresh);
        }
      } catch {
        // continuar con caché
      }
    })();
    return () => {
      active = false;
    };
  }, [updateVehiclesCache]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      setAppActive(nextState === 'active');
      if (nextState !== 'active') setTorchEnabled(false);
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!isCameraActive) {
      scanTokenRef.current += 1;
      if (nextTimerRef.current) {
        clearTimeout(nextTimerRef.current);
        nextTimerRef.current = null;
      }
      setTorchEnabled(false);
    }
  }, [isCameraActive]);

  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
      scanTokenRef.current += 1;
      if (nextTimerRef.current) clearTimeout(nextTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  const resumeScanning = useCallback(() => {
    bufferRef.current = { placa: '', count: 0, lastTimestamp: 0 };
    setConfirmedPlate(null);
    setLiveHint('Apunta a la placa...');
    scanTokenRef.current += 1;
  }, []);

  const lookupAndNavigate = useCallback(
    async (rawPlate: string) => {
      const key = claveBusqueda(rawPlate);
      const isKnown = knownPlatesMapRef.current.has(key);

      if (!isKnown && !validarPlaca(rawPlate)) {
        Alert.alert(
          'Formato inválido',
          'Ingresa o escanea una placa válida de auto (XXX-111-X, XX-1111-X) o motocicleta (6 caracteres alfanuméricos, ej. H3A44S).'
        );
        return;
      }

      const normalized =
        knownPlatesMapRef.current.get(key) ||
        normalizarPlaca(rawPlate) ||
        rawPlate.trim().toUpperCase();

      setIsSearching(true);
      try {
        let found = vehiclesRef.current.find((v) => claveBusqueda(v.plate) === key);

        if (!found) {
          const cached = await getCachedVehicles();
          if (cached) {
            updateVehiclesCache(cached);
            found = cached.find((v) => claveBusqueda(v.plate) === key);
          }
        }

        if (!found) {
          try {
            const freshList = await fetchVehiclesFromApi();
            updateVehiclesCache(freshList);
            found = freshList.find((v) => claveBusqueda(v.plate) === key);
          } catch {
            // offline
          }
        }

        if (found) {
          setConfirmedPlate(null);
          setDetectedInput('');
          navigation.navigate('MechanicVehicleDetail', {
            vehicleId: found.id,
            vehicle: found,
            detectedPlate: found.plate,
          });
        } else {
          Alert.alert(
            'Vehículo no encontrado',
            `La placa ${normalized} no está registrada en el taller.`,
            [{ text: 'Reintentar escaneo', onPress: resumeScanning }]
          );
        }
      } finally {
        setIsSearching(false);
      }
    },
    [navigation, resumeScanning, updateVehiclesCache]
  );

  const runSingleCapturePass = useCallback(
    async (forceImmediate = false) => {
      const currentToken = scanTokenRef.current;

      if (
        !isCameraActive ||
        !isCameraReady ||
        !cameraRef.current ||
        isScanningRef.current ||
        unmountedRef.current
      ) {
        return;
      }

      isScanningRef.current = true;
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

        if (!photo?.uri) {
          nextDelay = 250;
          return;
        }
        snapshotUri = photo.uri;

        const { rawText, extracted, nativeUnavailable } = await recognizePlateFromImageUri(
          snapshotUri,
          knownPlatesMapRef.current
        );

        if (nativeUnavailable) {
          setNativeModuleError('Módulo OCR no disponible en esta compilación.');
          return;
        }

        if (currentToken !== scanTokenRef.current || unmountedRef.current) return;

        if (extracted && extracted.placa) {
          setDetectedInput(extracted.placa);
          setLiveHint(`Detectada: ${extracted.placa}`);

          const isKnownWorkshopPlate = knownPlatesMapRef.current.has(extracted.clave);

          // Match instantáneo (1 frame) si coincide con un vehículo del taller o captura manual
          if (isKnownWorkshopPlate || forceImmediate) {
            Vibration.vibrate(80);
            scanTokenRef.current += 1;
            setTorchEnabled(false);
            setConfirmedPlate(extracted.placa);
            bufferRef.current = { placa: '', count: 0, lastTimestamp: 0 };
            lookupAndNavigate(extracted.placa);
            return;
          }

          // Placa válida desconocida: 2 lecturas en <= 4s para confirmar
          nextDelay = 80;
          const now = Date.now();
          const buf = bufferRef.current;
          const isExpired = now - buf.lastTimestamp > 4000;

          if (buf.placa === extracted.placa && !isExpired) {
            buf.count += 1;
            buf.lastTimestamp = now;
          } else {
            buf.placa = extracted.placa;
            buf.count = 1;
            buf.lastTimestamp = now;
          }

          if (buf.count >= 2) {
            Vibration.vibrate(80);
            scanTokenRef.current += 1;
            setTorchEnabled(false);
            setConfirmedPlate(extracted.placa);
            bufferRef.current = { placa: '', count: 0, lastTimestamp: 0 };
            lookupAndNavigate(extracted.placa);
            return;
          }
        } else if (rawText.trim()) {
          const cleanPreview = rawText.replace(/\s+/g, ' ').trim().slice(0, 24);
          setLiveHint(`Leyendo: ${cleanPreview}`);
          nextDelay = 250;
        } else {
          setLiveHint('Apunta a la placa...');
          nextDelay = 350;
        }
      } catch {
        nextDelay = 450;
      } finally {
        if (snapshotUri) await borrarArchivoTemporal(snapshotUri);
        isScanningRef.current = false;

        if (
          !forceImmediate &&
          currentToken === scanTokenRef.current &&
          !unmountedRef.current &&
          isCameraActive
        ) {
          if (nextTimerRef.current) clearTimeout(nextTimerRef.current);
          nextTimerRef.current = setTimeout(() => {
            if (currentToken === scanTokenRef.current && !unmountedRef.current) {
              runSingleCapturePass(false);
            }
          }, nextDelay);
        }
      }
    },
    [isCameraActive, isCameraReady, lookupAndNavigate]
  );

  useEffect(() => {
    if (isCameraActive && isCameraReady) {
      const currentToken = scanTokenRef.current;
      if (nextTimerRef.current) clearTimeout(nextTimerRef.current);
      nextTimerRef.current = setTimeout(() => {
        if (currentToken === scanTokenRef.current) {
          runSingleCapturePass(false);
        }
      }, 200);
      return () => {
        if (nextTimerRef.current) clearTimeout(nextTimerRef.current);
      };
    }
  }, [isCameraActive, isCameraReady, runSingleCapturePass]);

  const handleCameraReady = async () => {
    const optimal = await selectOptimalCameraPictureSize(cameraRef.current);
    if (optimal) setPictureSize(optimal);
    setIsCameraReady(true);
  };

  const canSearchManual =
    Boolean(detectedInput.trim()) &&
    (validarPlaca(detectedInput) || knownPlatesMapRef.current.has(claveBusqueda(detectedInput)));

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.cameraBox}>
          {nativeModuleError ? (
            <View style={styles.simulatedCamera}>
              <Ionicons name="alert-circle-outline" size={48} color={Colors.danger} />
              <Text style={styles.simulatedTitle}>OCR de cámara no disponible</Text>
              <Text style={styles.simulatedSub}>Puedes ingresar la placa manualmente abajo.</Text>
            </View>
          ) : !permission?.granted ? (
            <View style={styles.simulatedCamera}>
              <Ionicons name="camera-outline" size={48} color={Colors.gold} />
              <Text style={styles.simulatedTitle}>Permiso de Cámara Requerido</Text>
              <Text style={styles.simulatedSub}>
                Habilita la cámara para leer placas de auto o moto automáticamente.
              </Text>
              {permission?.canAskAgain && (
                <TouchableOpacity style={styles.btnPerm} onPress={requestPermission}>
                  <Text style={styles.btnPermText}>Habilitar Cámara</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <CameraView
              ref={cameraRef}
              style={StyleSheet.absoluteFill}
              active={isCameraActive}
              autofocus="on"
              pictureSize={pictureSize}
              enableTorch={torchEnabled}
              animateShutter={false}
              onCameraReady={handleCameraReady}
            />
          )}

          {/* Overlay con guía */}
          <View style={styles.overlay} pointerEvents="box-none">
            <View style={styles.maskDimmed} pointerEvents="none" />
            <View style={styles.maskRow} pointerEvents="box-none">
              <View style={styles.maskDimmed} pointerEvents="none" />
              <View style={[styles.guideFrame, confirmedPlate && { borderColor: Colors.success }]} pointerEvents="none">
                <View style={[styles.bracket, styles.bracketTL]} />
                <View style={[styles.bracket, styles.bracketTR]} />
                <View style={[styles.bracket, styles.bracketBL]} />
                <View style={[styles.bracket, styles.bracketBR]} />
                <View style={styles.framePatternBadge}>
                  <Text style={styles.framePatternText}>AUTO (XXX-111-X) / MOTO (H3A44S)</Text>
                </View>
              </View>
              <View style={styles.maskDimmed} pointerEvents="none" />
            </View>
            <View style={[styles.maskDimmed, styles.bottomOverlay]} pointerEvents="box-none">
              <View style={styles.liveHintPill}>
                <Text style={styles.guideInstruction}>
                  {confirmedPlate ? `Buscando ${confirmedPlate}...` : liveHint}
                </Text>
              </View>

              {permission?.granted && isCameraActive && (
                <View style={styles.cameraToolsRow}>
                  <TouchableOpacity
                    style={[styles.torchBtn, torchEnabled && { backgroundColor: Colors.gold }]}
                    onPress={() => setTorchEnabled(!torchEnabled)}
                  >
                    <Ionicons
                      name={torchEnabled ? 'flash' : 'flash-outline'}
                      size={20}
                      color={torchEnabled ? Colors.bgSection : Colors.textWhite}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.snapBtn}
                    onPress={() => runSingleCapturePass(true)}
                  >
                    <Ionicons name="scan" size={18} color={Colors.bgSection} style={{ marginRight: 6 }} />
                    <Text style={styles.snapBtnText}>Leer Ahora</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Panel Inferior para búsqueda manual o confirmación */}
        <View style={styles.bottomPanel}>
          <Text style={styles.panelTitle}>BÚSQUEDA DIRECTA POR PLACA (AUTO O MOTO)</Text>
          <View style={styles.manualRow}>
            <TextInput
              style={styles.plateInput}
              placeholder="Ej. QRO-123-A o H3A44S"
              placeholderTextColor={Colors.textMuted}
              value={detectedInput}
              onChangeText={(val) => setDetectedInput(val.toUpperCase())}
              autoCapitalize="characters"
            />
            <TouchableOpacity
              style={[
                styles.btnLookup,
                (!canSearchManual || isSearching) && { opacity: 0.45 },
              ]}
              onPress={() => lookupAndNavigate(detectedInput)}
              disabled={!canSearchManual || isSearching}
            >
              {isSearching ? (
                <ActivityIndicator size="small" color={Colors.bgSection} />
              ) : (
                <Text style={styles.btnLookupText}>Buscar</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgBody,
  },
  cameraBox: {
    flex: 1,
    position: 'relative',
    backgroundColor: Colors.bgBody,
  },
  simulatedCamera: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#0a0f1d',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  simulatedTitle: {
    color: Colors.textWhite,
    fontSize: FontSize.base,
    fontFamily: Fonts.outfit.bold,
    marginTop: Spacing.md,
  },
  simulatedSub: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.regular,
    textAlign: 'center',
    marginTop: Spacing.xs,
    maxWidth: 260,
  },
  btnPerm: {
    marginTop: Spacing.md,
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.borderGold,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
  },
  btnPermText: {
    color: Colors.goldLight,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.medium,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'column',
  },
  maskDimmed: {
    flex: 1,
    backgroundColor: 'rgba(6, 10, 19, 0.62)',
  },
  maskRow: {
    flexDirection: 'row',
    height: 140,
    alignItems: 'center',
  },
  guideFrame: {
    width: '86%',
    height: 140,
    position: 'relative',
    alignSelf: 'center',
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bracket: {
    position: 'absolute',
    width: 26,
    height: 26,
    borderColor: Colors.gold,
  },
  bracketTL: { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4 },
  bracketTR: { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4 },
  bracketBL: { bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4 },
  bracketBR: { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4 },
  framePatternBadge: {
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  framePatternText: {
    color: Colors.goldLight,
    fontSize: 10,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontWeight: '700',
  },
  bottomOverlay: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
  },
  liveHintPill: {
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  guideInstruction: {
    color: Colors.textWhite,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.medium,
  },
  cameraToolsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  torchBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  snapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.gold,
    paddingHorizontal: Spacing.lg,
    height: 42,
    borderRadius: Radius.full,
    ...Shadows.gold,
  },
  snapBtnText: {
    color: Colors.bgSection,
    fontSize: FontSize.xs,
    fontFamily: Fonts.outfit.bold,
  },
  bottomPanel: {
    backgroundColor: Colors.bgSurface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    padding: Spacing.lg,
  },
  panelTitle: {
    color: Colors.textMuted,
    fontSize: 11,
    fontFamily: Fonts.outfit.semiBold,
    letterSpacing: 0.8,
    marginBottom: Spacing.sm,
  },
  manualRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
  },
  plateInput: {
    flex: 1,
    backgroundColor: Colors.bgInput,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    height: 48,
    color: Colors.goldLight,
    fontSize: FontSize.base,
    fontFamily: Fonts.outfit.bold,
    letterSpacing: 1.5,
  },
  btnLookup: {
    backgroundColor: Colors.gold,
    height: 48,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.gold,
  },
  btnLookupText: {
    color: Colors.bgSection,
    fontSize: FontSize.sm,
    fontFamily: Fonts.outfit.bold,
  },
});

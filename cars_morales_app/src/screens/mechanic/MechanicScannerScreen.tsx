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
import TextRecognition from '@react-native-ml-kit/text-recognition';
import { MechanicStackParamList } from '../../navigation/types';
import { Colors, FontSize, Fonts, Radius, Spacing, Shadows } from '../../theme';
import {
  extraerPlacaDeTextoOCR,
  validarPlaca,
  normalizarPlaca,
  claveBusqueda,
} from '../../utils/validarPlaca';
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
  const [confirmedPlate, setConfirmedPlate] = useState<string | null>(null);
  const [detectedInput, setDetectedInput] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [nativeModuleError, setNativeModuleError] = useState<string | null>(null);

  const bufferRef = useRef<BufferEntry>({ placa: '', count: 0, lastTimestamp: 0 });
  const scanTokenRef = useRef(0);
  const isScanningRef = useRef(false);
  const unmountedRef = useRef(false);
  const nextTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isCameraMounted =
    isFocused &&
    appActive &&
    confirmedPlate === null &&
    !nativeModuleError;

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      setAppActive(nextState === 'active');
      if (nextState !== 'active') setTorchEnabled(false);
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!isCameraMounted) {
      scanTokenRef.current += 1;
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
      if (nextTimerRef.current) clearTimeout(nextTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  const lookupAndNavigate = useCallback(async (rawPlate: string) => {
    if (!validarPlaca(rawPlate)) {
      Alert.alert(
        'Formato inválido',
        'Ingresa o escanea una placa válida de auto (XXX-111-X, XX-1111-X) o motocicleta (6 caracteres alfanuméricos, ej. H3A44S).'
      );
      return;
    }

    const normalized = normalizarPlaca(rawPlate) || rawPlate.trim().toUpperCase();
    const key = claveBusqueda(normalized);
    setIsSearching(true);

    try {
      let cached = await getCachedVehicles();
      let found: Vehicle | undefined = cached?.find((v) => claveBusqueda(v.plate) === key);

      if (!found) {
        try {
          const freshList = await fetchVehiclesFromApi();
          found = freshList.find((v) => claveBusqueda(v.plate) === key);
        } catch {
          // Si no hay red y no está en caché
        }
      }

      if (found) {
        setConfirmedPlate(null);
        setDetectedInput('');
        navigation.navigate('MechanicVehicleDetail', {
          vehicleId: found.id,
          vehicle: found,
          detectedPlate: normalized,
        });
      } else {
        Alert.alert(
          'Vehículo no encontrado',
          `La placa ${normalized} no está registrada en el taller. Pide al Administrador darla de alta o verifica los caracteres.`,
          [
            {
              text: 'Reintentar escaneo',
              onPress: () => {
                setConfirmedPlate(null);
                scanTokenRef.current += 1;
                setIsCameraReady(false);
              },
            },
          ]
        );
      }
    } finally {
      setIsSearching(false);
    }
  }, [navigation]);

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
    let snapshotUri: string | null = null;
    let nextDelay = 150;

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.35,
        skipProcessing: true,
        shutterSound: false,
        exif: false,
      });

      if (currentToken !== scanTokenRef.current || unmountedRef.current) {
        if (photo?.uri) await borrarArchivoTemporal(photo.uri);
        return;
      }

      if (!photo || !photo.uri) return;
      snapshotUri = photo.uri;

      let ocrResult;
      try {
        ocrResult = await TextRecognition.recognize(snapshotUri);
      } catch (err: any) {
        const errMsg = String(err?.message || err);
        if (
          errMsg.includes('not seem to be linked') ||
          errMsg.includes('null') ||
          errMsg.includes('TextRecognition')
        ) {
          setNativeModuleError('Módulo OCR no disponible en esta compilación.');
          return;
        }
        nextDelay = 1200;
        return;
      }

      if (currentToken !== scanTokenRef.current || unmountedRef.current) return;

      const textBlocks = ocrResult?.blocks?.map((b) => b.text) || [];
      const rawText = ocrResult?.text || '';

      if (!textBlocks.length || !rawText.trim()) {
        nextDelay = 1200;
      } else {
        const extracted = extraerPlacaDeTextoOCR(textBlocks);
        if (extracted && extracted.placa) {
          nextDelay = 150;
          const now = Date.now();
          const buf = bufferRef.current;
          const isExpired = now - buf.lastTimestamp > 5000;

          if (buf.placa === extracted.placa && !isExpired) {
            buf.count += 1;
            buf.lastTimestamp = now;
          } else {
            buf.placa = extracted.placa;
            buf.count = 1;
            buf.lastTimestamp = now;
          }

          if (buf.count >= 2) {
            Vibration.vibrate(100);
            scanTokenRef.current += 1;
            setTorchEnabled(false);
            setConfirmedPlate(extracted.placa);
            setDetectedInput(extracted.placa);
            bufferRef.current = { placa: '', count: 0, lastTimestamp: 0 };
            lookupAndNavigate(extracted.placa);
            return;
          }
        } else {
          nextDelay = 900;
        }
      }
    } catch {
      nextDelay = 1200;
    } finally {
      if (snapshotUri) await borrarArchivoTemporal(snapshotUri);
      isScanningRef.current = false;
      if (currentToken === scanTokenRef.current && !unmountedRef.current) {
        if (nextTimerRef.current) clearTimeout(nextTimerRef.current);
        nextTimerRef.current = setTimeout(() => {
          if (currentToken === scanTokenRef.current && !unmountedRef.current) {
            processFrame();
          }
        }, nextDelay);
      }
    }
  }, [isCameraMounted, isCameraReady, lookupAndNavigate]);

  useEffect(() => {
    if (isCameraMounted && isCameraReady) {
      const currentToken = scanTokenRef.current;
      if (nextTimerRef.current) clearTimeout(nextTimerRef.current);
      nextTimerRef.current = setTimeout(() => {
        if (currentToken === scanTokenRef.current) processFrame();
      }, 300);
      return () => {
        if (nextTimerRef.current) clearTimeout(nextTimerRef.current);
      };
    }
  }, [isCameraMounted, isCameraReady, processFrame]);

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
          ) : isCameraMounted ? (
            <CameraView
              ref={cameraRef}
              style={StyleSheet.absoluteFill}
              enableTorch={torchEnabled}
              animateShutter={false}
              onCameraReady={() => setIsCameraReady(true)}
            />
          ) : (
            <View style={styles.simulatedCamera}>
              <Ionicons name="checkmark-circle" size={48} color={Colors.success} />
              <Text style={styles.simulatedTitle}>Placa Detectada: {confirmedPlate}</Text>
            </View>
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
              <Text style={styles.guideInstruction}>
                {confirmedPlate ? `Buscando ${confirmedPlate}...` : 'Encuadra la placa de auto o moto'}
              </Text>
              {permission?.granted && isCameraMounted && (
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
                (!validarPlaca(detectedInput) || isSearching) && { opacity: 0.45 },
              ]}
              onPress={() => lookupAndNavigate(detectedInput)}
              disabled={!validarPlaca(detectedInput) || isSearching}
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
    backgroundColor: 'rgba(6, 10, 19, 0.65)',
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
  },
  guideInstruction: {
    color: Colors.textWhite,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.medium,
    marginTop: Spacing.md,
  },
  torchBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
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

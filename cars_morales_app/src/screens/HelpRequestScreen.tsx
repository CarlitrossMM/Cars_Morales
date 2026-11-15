import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Fonts, Radius, Spacing, Shadows } from '../theme';
import { useAuth } from '../context/AuthContext';
import { emergencyService } from '../services/emergencyService';

export default function HelpRequestScreen() {
  const { user } = useAuth();
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchLocation = async () => {
    setIsLocating(true);
    setErrorMessage('');
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setHasPermission(false);
        setErrorMessage('Permiso de GPS denegado. Actívalo en ajustes para solicitar auxilio.');
        setIsLocating(false);
        return;
      }

      setHasPermission(true);
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setLocation(position);
    } catch (err: any) {
      setErrorMessage(err.message || 'No se pudo obtener la posición GPS.');
    } finally {
      setIsLocating(false);
    }
  };

  useEffect(() => {
    fetchLocation();
  }, []);

  const handleSendHelp = async () => {
    if (!location) {
      Alert.alert('Atención', 'Obteniendo señal GPS. Espera un momento.');
      fetchLocation();
      return;
    }

    setIsSending(true);
    try {
      await emergencyService.dispatch({
        userId: user?.id,
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        altitude: location.coords.altitude,
        accuracy: location.coords.accuracy,
        serviceType: 'EMERGENCIA_ASISTENCIA_VIAL',
      });

      setSentSuccess(true);
      Alert.alert(
        '¡Solicitud Enviada!',
        'Solicitud recibida. Un técnico se comunicará contigo de inmediato.',
        [{ text: 'ENTENDIDO' }]
      );
    } catch (err: any) {
      Alert.alert(
        'Error',
        'No se pudo transmitir la alerta. Revisa tu conexión a internet o llama directamente al taller.'
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.iconCircle}>
          <Ionicons name="navigate" size={42} color={Colors.danger} />
        </View>
        <Text style={styles.title}>AUXILIO VIAL 24/7</Text>
        <Text style={styles.subtitle}>
          Si te quedaste varado o tuviste un percance, envía tus coordenadas GPS al taller.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Ubicación Actual (GPS)</Text>

        {isLocating ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="small" color={Colors.gold} />
            <Text style={styles.locatingText}>Obteniendo coordenadas de alta precisión…</Text>
          </View>
        ) : location ? (
          <View style={styles.coordsBox}>
            <View style={styles.coordRow}>
              <Text style={styles.coordLabel}>Latitud:</Text>
              <Text style={styles.coordValue}>{location.coords.latitude.toFixed(6)}</Text>
            </View>
            <View style={styles.coordRow}>
              <Text style={styles.coordLabel}>Longitud:</Text>
              <Text style={styles.coordValue}>{location.coords.longitude.toFixed(6)}</Text>
            </View>
            <View style={styles.coordRow}>
              <Text style={styles.coordLabel}>Precisión:</Text>
              <Text style={styles.coordValue}>±{location.coords.accuracy?.toFixed(1) || '0'} m</Text>
            </View>
          </View>
        ) : (
          <View style={styles.centerBox}>
            <Text style={styles.errorText}>{errorMessage || 'Sin señal de ubicación'}</Text>
            <TouchableOpacity style={styles.btnSecondary} onPress={fetchLocation}>
              <Text style={styles.btnSecondaryText}>Reintentar GPS</Text>
            </TouchableOpacity>
          </View>
        )}

        {sentSuccess ? (
          <View style={styles.successBanner}>
            <Ionicons name="checkmark-circle" size={24} color={Colors.success} />
            <Text style={styles.successText}>
              Solicitud recibida. Un técnico se comunicará contigo.
            </Text>
          </View>
        ) : null}

        <TouchableOpacity
          style={[styles.btnEmergency, (!location || isSending) && styles.btnDisabled]}
          onPress={handleSendHelp}
          disabled={!location || isSending}
          activeOpacity={0.85}
        >
          {isSending ? (
            <ActivityIndicator color={Colors.textWhite} />
          ) : (
            <>
              <Ionicons name="warning" size={20} color={Colors.textWhite} style={{ marginRight: 8 }} />
              <Text style={styles.btnEmergencyText}>SOLICITAR ASISTENCIA VIAL</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.infoBox}>
        <Ionicons name="information-circle-outline" size={20} color={Colors.goldLight} />
        <Text style={styles.infoText}>
          El personal técnico del taller recibirá una alerta inmediata con un enlace directo a Google Maps para acudir en tu auxilio.
        </Text>
      </View>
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
  header: {
    alignItems: 'center',
    marginVertical: Spacing.lg,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 2,
    borderColor: Colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    color: Colors.gold,
    fontSize: FontSize.xl,
    fontFamily: Fonts.outfit.bold,
    letterSpacing: 1.5,
  },
  subtitle: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.regular,
    textAlign: 'center',
    marginTop: Spacing.xs,
    maxWidth: 300,
    lineHeight: 20,
  },
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginTop: Spacing.md,
    ...Shadows.card,
  },
  cardTitle: {
    color: Colors.textWhite,
    fontSize: FontSize.base,
    fontFamily: Fonts.inter.semiBold,
    marginBottom: Spacing.md,
  },
  centerBox: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
  locatingText: {
    color: Colors.textLight,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.regular,
    marginTop: Spacing.sm,
  },
  coordsBox: {
    backgroundColor: Colors.bgElevated,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  coordRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  coordLabel: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.medium,
  },
  coordValue: {
    color: Colors.textWhite,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.semiBold,
  },
  btnSecondary: {
    backgroundColor: Colors.bgElevated,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginTop: Spacing.md,
  },
  btnSecondaryText: {
    color: Colors.textLight,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.medium,
  },
  btnEmergency: {
    backgroundColor: Colors.danger,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    marginTop: Spacing.xs,
    ...Shadows.card,
  },
  btnDisabled: {
    opacity: 0.5,
  },
  btnEmergencyText: {
    color: Colors.textWhite,
    fontSize: FontSize.sm,
    fontFamily: Fonts.outfit.bold,
    letterSpacing: 1,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: Colors.success,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  successText: {
    color: Colors.success,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.medium,
    marginLeft: Spacing.sm,
    flex: 1,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(212, 160, 23, 0.08)',
    borderWidth: 1,
    borderColor: Colors.borderGold,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginTop: Spacing.lg,
  },
  infoText: {
    color: Colors.textLight,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.regular,
    marginLeft: Spacing.sm,
    flex: 1,
    lineHeight: 18,
  },
  errorText: {
    color: Colors.danger,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.regular,
    textAlign: 'center',
  },
});

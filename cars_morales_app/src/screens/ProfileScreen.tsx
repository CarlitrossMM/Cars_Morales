import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { Colors, FontSize, Fonts, Radius, Spacing, Shadows } from '../theme';

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert('Cerrar Sesión', '¿Estás seguro de que deseas desconectar tu cuenta?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Cerrar Sesión',
        style: 'destructive',
        onPress: async () => {
          await logout();
        },
      },
    ]);
  };

  const roleLabel =
    user?.role === 'ADMIN'
      ? 'ADMINISTRADOR DEL TALLER'
      : user?.role === 'MECHANIC'
      ? 'MECÁNICO DE TALLER'
      : 'CLIENTE REGISTRADO';
  const roleColor =
    user?.role === 'ADMIN'
      ? Colors.gold
      : user?.role === 'MECHANIC'
      ? Colors.goldLight
      : Colors.accentLight;
  const roleIcon =
    user?.role === 'ADMIN' || user?.role === 'MECHANIC' ? 'construct' : 'person';

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Tarjeta de Usuario */}
        <View style={styles.card}>
          <View style={styles.avatarRow}>
            <View style={[styles.avatarCircle, { borderColor: roleColor }]}>
              <Ionicons
                name={roleIcon}
                size={28}
                color={roleColor}
              />
            </View>
            <View style={{ flex: 1, marginLeft: Spacing.md }}>
              <Text style={styles.userName}>{user?.name || 'Usuario'}</Text>
              <Text style={styles.userEmail}>{user?.email || 'correo@ejemplo.com'}</Text>
              <View style={[styles.roleBadge, { borderColor: roleColor }]}>
                <Text style={[styles.roleBadgeText, { color: roleColor }]}>{roleLabel}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Información Técnica y Notificaciones */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>NOTIFICACIONES Y ESTADO</Text>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Notificaciones Push:</Text>
            <Text style={styles.infoValue}>
              {user?.id ? 'Canal sincronizado' : 'Pendiente'}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>ID de Usuario:</Text>
            <Text style={styles.infoValue}>#{user?.id || '—'}</Text>
          </View>

          {user?.wearablePin ? (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>PIN Smartwatch:</Text>
              <Text style={[styles.infoValue, { color: Colors.goldLight }]}>
                {user.wearablePin}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* Botón Logout */}
      <TouchableOpacity
        style={styles.btnLogout}
        onPress={handleLogout}
        activeOpacity={0.85}
      >
        <Ionicons name="log-out-outline" size={20} color={Colors.danger} style={{ marginRight: 8 }} />
        <Text style={styles.btnLogoutText}>CERRAR SESIÓN</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgBody,
    padding: Spacing.lg,
    justifyContent: 'space-between',
  },
  content: {
    paddingTop: Spacing.md,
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
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.bgElevated,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    color: Colors.textWhite,
    fontSize: FontSize.lg,
    fontFamily: Fonts.inter.bold,
  },
  userEmail: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.regular,
    marginTop: 2,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    marginTop: Spacing.xs,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  roleBadgeText: {
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.semiBold,
    letterSpacing: 0.5,
  },
  sectionTitle: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontFamily: Fonts.outfit.semiBold,
    letterSpacing: 1,
    marginBottom: Spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.xs,
  },
  infoLabel: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.regular,
  },
  infoValue: {
    color: Colors.textLight,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.medium,
  },
  btnLogout: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.danger,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.md,
  },
  btnLogoutText: {
    color: Colors.danger,
    fontSize: FontSize.sm,
    fontFamily: Fonts.outfit.bold,
    letterSpacing: 1,
  },
});

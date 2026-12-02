import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Modal,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Fonts, Radius, Spacing, Shadows } from '../theme';
import { UserData, useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';

const ROLES: Array<'CLIENT' | 'MECHANIC' | 'ADMIN'> = ['CLIENT', 'MECHANIC', 'ADMIN'];

export default function AdminUsersScreen() {
  const { user: currentAdmin } = useAuth();
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal Crear / Editar
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'CLIENT' | 'MECHANIC' | 'ADMIN'>('CLIENT');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const loadUsers = useCallback(async () => {
    if (!currentAdmin?.id) {
      setLoading(false);
      return;
    }
    try {
      const data = await authService.adminGetUsers(currentAdmin.id);
      setUsers(data);
    } catch {
      try {
        const fallback = await authService.getUsers();
        setUsers(fallback);
      } catch {
        Alert.alert('Error', 'No se pudo cargar la lista de usuarios.');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentAdmin?.id]);

  useFocusEffect(
    useCallback(() => {
      loadUsers();
    }, [loadUsers])
  );

  const openCreateModal = () => {
    setEditingUser(null);
    setName('');
    setEmail('');
    setPassword('');
    setRole('CLIENT');
    setFormError('');
    setModalVisible(true);
  };

  const openEditModal = (target: UserData) => {
    setEditingUser(target);
    setName(target.name);
    setEmail(target.email);
    setPassword('');
    setRole(target.role || 'CLIENT');
    setFormError('');
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!currentAdmin?.id || saving) return;
    if (!name.trim() || !email.trim()) {
      setFormError('Nombre y correo son obligatorios.');
      return;
    }
    if (!editingUser && !password) {
      setFormError('Ingresa una contraseña para el nuevo usuario.');
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      if (editingUser) {
        await authService.adminUpdateUser(currentAdmin.id, editingUser.id, {
          name: name.trim(),
          email: email.trim(),
          role,
          ...(password ? { password } : {}),
        });
      } else {
        await authService.adminCreateUser(currentAdmin.id, {
          name: name.trim(),
          email: email.trim(),
          password,
          role,
        });
      }
      setModalVisible(false);
      await loadUsers();
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        (err?.response?.status === 404
          ? 'Endpoint /api/admin/users no disponible aún en el servidor desplegado.'
          : 'No se pudo guardar el usuario.');
      setFormError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (target: UserData) => {
    if (!currentAdmin?.id) return;
    if (target.id === currentAdmin.id) {
      Alert.alert('Acción no permitida', 'No puedes eliminar tu propia cuenta en sesión.');
      return;
    }
    Alert.alert(
      'Eliminar Usuario',
      `¿Seguro que deseas eliminar a ${target.name} (${target.email})?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await authService.adminDeleteUser(currentAdmin.id, target.id);
              await loadUsers();
            } catch (err: any) {
              Alert.alert('Error', err?.response?.data?.message || 'No se pudo eliminar el usuario.');
            }
          },
        },
      ]
    );
  };

  const filtered = users.filter((u) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.role || '').toLowerCase().includes(q)
    );
  });

  const getRoleColor = (r?: string) => {
    if (r === 'ADMIN') return Colors.gold;
    if (r === 'MECHANIC') return Colors.accentLight;
    return Colors.success;
  };

  const renderItem = ({ item }: { item: UserData }) => {
    const isSelf = item.id === currentAdmin?.id;
    const roleColor = getRoleColor(item.role);

    return (
      <View style={styles.card}>
        <View style={styles.cardTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.userName}>
              {item.name} {isSelf ? '(Tú)' : ''}
            </Text>
            <Text style={styles.userEmail}>{item.email}</Text>
            {item.wearablePin ? (
              <Text style={styles.pinText}>PIN Smartwatch: {item.wearablePin}</Text>
            ) : null}
          </View>
          <View style={[styles.roleBadge, { borderColor: roleColor }]}>
            <Text style={[styles.roleBadgeText, { color: roleColor }]}>{item.role}</Text>
          </View>
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.btnEdit} onPress={() => openEditModal(item)}>
            <Ionicons name="create-outline" size={16} color={Colors.goldLight} style={{ marginRight: 6 }} />
            <Text style={styles.btnEditText}>Editar / Rol</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.btnDelete, isSelf && { opacity: 0.35 }]}
            onPress={() => handleDelete(item)}
            disabled={isSelf}
          >
            <Ionicons name="trash-outline" size={16} color={Colors.danger} style={{ marginRight: 4 }} />
            <Text style={styles.btnDeleteText}>Eliminar</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={Colors.textMuted} style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar usuario o rol..."
            placeholderTextColor={Colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
          />
        </View>
        <TouchableOpacity style={styles.btnAdd} onPress={openCreateModal} activeOpacity={0.85}>
          <Ionicons name="person-add" size={18} color={Colors.bgSection} />
        </TouchableOpacity>
      </View>

      {loading && !refreshing ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.gold} />
          <Text style={styles.loadingText}>Cargando usuarios...</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadUsers();
              }}
              tintColor={Colors.gold}
              colors={[Colors.gold]}
            />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.loadingText}>No hay usuarios registrados.</Text>
            </View>
          }
        />
      )}

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingUser ? 'Editar Usuario y Rol' : 'Nuevo Usuario'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.textLight} />
              </TouchableOpacity>
            </View>

            {formError ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{formError}</Text>
              </View>
            ) : null}

            <Text style={styles.label}>Nombre Completo *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej. Roberto Morales"
              placeholderTextColor={Colors.textMuted}
              value={name}
              onChangeText={setName}
            />

            <Text style={styles.label}>Correo Electrónico *</Text>
            <TextInput
              style={styles.input}
              placeholder="correo@carsmorales.com"
              placeholderTextColor={Colors.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />

            <Text style={styles.label}>
              {editingUser ? 'Nueva Contraseña (opcional)' : 'Contraseña *'}
            </Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor={Colors.textMuted}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            <Text style={styles.label}>Rol del Usuario *</Text>
            <View style={styles.rolesRow}>
              {ROLES.map((r) => {
                const selected = role === r;
                const lockedSelf = editingUser?.id === currentAdmin?.id && r !== 'ADMIN';
                return (
                  <TouchableOpacity
                    key={r}
                    style={[
                      styles.roleChip,
                      selected && { borderColor: getRoleColor(r), backgroundColor: 'rgba(255,255,255,0.08)' },
                      lockedSelf && { opacity: 0.35 },
                    ]}
                    disabled={lockedSelf}
                    onPress={() => setRole(r)}
                  >
                    <Text
                      style={[
                        styles.roleChipText,
                        selected && { color: getRoleColor(r), fontFamily: Fonts.outfit.bold },
                      ]}
                    >
                      {r}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity style={styles.btnSave} onPress={handleSave} disabled={saving}>
              {saving ? (
                <ActivityIndicator color={Colors.bgSection} />
              ) : (
                <Text style={styles.btnSaveText}>Guardar Usuario</Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgBody },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 46,
  },
  searchInput: { flex: 1, color: Colors.textWhite, fontSize: FontSize.sm, fontFamily: Fonts.inter.regular },
  btnAdd: {
    width: 46,
    height: 46,
    borderRadius: Radius.md,
    backgroundColor: Colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.gold,
  },
  listContent: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing['3xl'] },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  loadingText: { color: Colors.textMuted, fontSize: FontSize.sm, marginTop: Spacing.sm },
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    ...Shadows.card,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: Spacing.sm },
  userName: { color: Colors.textWhite, fontSize: FontSize.base, fontFamily: Fonts.inter.semiBold },
  userEmail: { color: Colors.textMuted, fontSize: FontSize.xs, marginTop: 2 },
  pinText: { color: Colors.goldLight, fontSize: 11, marginTop: 4, fontFamily: Fonts.inter.medium },
  roleBadge: {
    borderWidth: 1,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  roleBadgeText: { fontSize: 11, fontFamily: Fonts.outfit.bold },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  btnEdit: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.borderGold,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
  },
  btnEditText: { color: Colors.goldLight, fontSize: FontSize.xs, fontFamily: Fonts.inter.semiBold },
  btnDelete: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.35)',
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  btnDeleteText: { color: Colors.danger, fontSize: FontSize.xs, fontFamily: Fonts.inter.semiBold },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: Colors.bgCard,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.xl,
    borderTopWidth: 1,
    borderColor: Colors.border,
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  modalTitle: { color: Colors.textWhite, fontSize: FontSize.lg, fontFamily: Fonts.outfit.bold },
  label: { color: Colors.textLight, fontSize: FontSize.xs, fontFamily: Fonts.inter.medium, marginBottom: 4 },
  input: {
    backgroundColor: Colors.bgInput,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    color: Colors.textWhite,
    fontSize: FontSize.sm,
    marginBottom: Spacing.md,
  },
  rolesRow: { flexDirection: 'row', gap: Spacing.xs, marginBottom: Spacing.lg },
  roleChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  roleChipText: { color: Colors.textMuted, fontSize: FontSize.xs, fontFamily: Fonts.inter.medium },
  btnSave: {
    backgroundColor: Colors.gold,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    ...Shadows.gold,
  },
  btnSaveText: { color: Colors.bgSection, fontSize: FontSize.sm, fontFamily: Fonts.outfit.bold },
  errorBox: {
    backgroundColor: 'rgba(239,68,68,0.14)',
    borderWidth: 1,
    borderColor: Colors.danger,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    marginBottom: Spacing.md,
  },
  errorText: { color: Colors.danger, fontSize: FontSize.xs },
});

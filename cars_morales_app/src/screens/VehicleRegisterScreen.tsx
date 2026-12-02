import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Switch,
  ActivityIndicator,
  Alert,
  Modal,
  FlatList,
} from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { VehicleStackParamList } from '../navigation/types';
import { Colors, FontSize, Fonts, Radius, Spacing, Shadows } from '../theme';
import { FormScreen } from '../components/FormScreen';
import { createVehicle } from '../services/vehicleService';
import { authService } from '../services/authService';
import { UserData } from '../context/AuthContext';
import { normalizarPlaca, validarPlaca } from '../utils/validarPlaca';

type VehicleRegisterRouteProp = RouteProp<
  VehicleStackParamList,
  'VehicleRegister'
>;

type VehicleRegisterNavProp = StackNavigationProp<
  VehicleStackParamList,
  'VehicleRegister'
>;

interface Props {
  route: VehicleRegisterRouteProp;
  navigation: VehicleRegisterNavProp;
}

export default function VehicleRegisterScreen({ route, navigation }: Props) {
  const initialPlate = (route.params as any)?.scannedPlate || (route.params as any)?.placa || '';

  const [model, setModel] = useState('');
  const [plate, setPlate] = useState(initialPlate);
  const [isRegisteredClient, setIsRegisteredClient] = useState(false);
  const [ownerName, setOwnerName] = useState('');
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [quoteDetails, setQuoteDetails] = useState('');

  // Selector modal de clientes
  const [usersList, setUsersList] = useState<UserData[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [isUserModalVisible, setIsUserModalVisible] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Estados de validación y carga
  const [plateError, setPlateError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialPlate) {
      handlePlateBlur();
    }
  }, [initialPlate]);

  // Cargar usuarios cuando se activa el switch
  useEffect(() => {
    if (isRegisteredClient && usersList.length === 0) {
      fetchUsers();
    }
  }, [isRegisteredClient]);

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const users = await authService.getUsers();
      // Filtrar usuarios con rol CLIENT si aplica
      const clientsOnly = users.filter((u) => u.role === 'CLIENT' || !u.role);
      setUsersList(clientsOnly.length > 0 ? clientsOnly : users);
    } catch (err) {
      Alert.alert('Error', 'No se pudo cargar el directorio de usuarios web.');
    } finally {
      setLoadingUsers(false);
    }
  };

  const handlePlateBlur = () => {
    if (!plate.trim()) {
      setPlateError('');
      return;
    }
    const normalized = normalizarPlaca(plate);
    if (normalized) {
      setPlate(normalized);
      setPlateError('');
    } else {
      if (!validarPlaca(plate)) {
        setPlateError('Placa no cumple formato oficial (auto QRO-123-A / MO-1234-X o moto H3A44S)');
      } else {
        setPlateError('');
      }
    }
  };

  const handleSelectUser = (user: UserData) => {
    setSelectedUser(user);
    setOwnerName(user.name);
    setIsUserModalVisible(false);
  };

  const handleSubmit = async () => {
    if (!model.trim()) {
      Alert.alert('Campo requerido', 'Por favor ingresa el modelo del vehículo.');
      return;
    }

    if (!plate.trim() || !validarPlaca(plate)) {
      setPlateError('Placa no cumple formato oficial (auto QRO-123-A / MO-1234-X o moto H3A44S)');
      Alert.alert('Placa inválida', 'Corrige la placa antes de registrar.');
      return;
    }

    if (isRegisteredClient && !selectedUser) {
      Alert.alert('Cliente no seleccionado', 'Por favor selecciona un cliente registrado.');
      return;
    }

    if (!isRegisteredClient && !ownerName.trim()) {
      Alert.alert('Campo requerido', 'Por favor ingresa el nombre del propietario de paso.');
      return;
    }

    setSubmitting(true);
    try {
      await createVehicle({
        model: model.trim(),
        plate: plate.trim().toUpperCase(),
        repairStatus: 'En diagnóstico',
        quoteDetails: quoteDetails.trim() || undefined,
        ownerName: isRegisteredClient ? selectedUser!.name : ownerName.trim(),
        userId: isRegisteredClient ? selectedUser!.id : null,
      });

      Alert.alert('Éxito', 'Vehículo registrado correctamente en taller.', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (err: any) {
      Alert.alert(
        'Error al registrar',
        err.response?.data?.message || 'No se pudo guardar el vehículo. Intenta de nuevo.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const filteredUsers = usersList.filter(
    (u) =>
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <FormScreen>
      <View style={styles.header}>
        <Text style={styles.title}>REGISTRO DE UNIDAD</Text>
        <Text style={styles.subtitle}>Alta técnica y asignación en taller</Text>
      </View>

      <View style={styles.card}>
        {/* Modelo */}
        <Text style={styles.label}>Modelo del Vehículo *</Text>
        <TextInput
          style={styles.input}
          placeholder="ej. Toyota Hilux 2022 o Aveo 2020"
          placeholderTextColor={Colors.textMuted}
          value={model}
          onChangeText={setModel}
        />

        {/* Placa */}
        <Text style={styles.label}>Placas Oficiales *</Text>
        <TextInput
          style={[styles.input, plateError ? styles.inputError : null]}
          placeholder="ej. QRO-123-A, MO-1234-X o moto H3A44S"
          placeholderTextColor={Colors.textMuted}
          value={plate}
          onChangeText={(val) => {
            setPlate(val);
            if (plateError) setPlateError('');
          }}
          onBlur={handlePlateBlur}
          autoCapitalize="characters"
        />
        {plateError ? <Text style={styles.errorText}>{plateError}</Text> : null}

        {/* Switch Propietario */}
        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.switchLabel}>¿Cliente con cuenta web?</Text>
            <Text style={styles.switchSub}>Vincular para notificaciones push en tiempo real</Text>
          </View>
          <Switch
            value={isRegisteredClient}
            onValueChange={(val) => {
              setIsRegisteredClient(val);
              if (!val) setSelectedUser(null);
            }}
            trackColor={{ false: Colors.bgElevated, true: Colors.goldDark }}
            thumbColor={isRegisteredClient ? Colors.gold : Colors.textMuted}
          />
        </View>

        {isRegisteredClient ? (
          <View style={styles.selectorContainer}>
            <Text style={styles.label}>Cliente Registrado *</Text>
            <TouchableOpacity
              style={styles.userPickerBtn}
              onPress={() => setIsUserModalVisible(true)}
            >
              <Ionicons name="person-circle-outline" size={20} color={Colors.gold} />
              <Text
                style={[
                  styles.userPickerText,
                  !selectedUser && { color: Colors.textMuted },
                ]}
              >
                {selectedUser
                  ? `${selectedUser.name} (${selectedUser.email})`
                  : 'Toca para seleccionar un cliente web'}
              </Text>
              <Ionicons name="chevron-down" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          </View>
        ) : (
          <View>
            <Text style={styles.label}>Nombre de Propietario (de paso) *</Text>
            <TextInput
              style={styles.input}
              placeholder="ej. Juan Carlos López"
              placeholderTextColor={Colors.textMuted}
              value={ownerName}
              onChangeText={setOwnerName}
            />
          </View>
        )}

        {/* Cotización opcional */}
        <Text style={styles.label}>Detalles de Cotización / Presupuesto</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="ej. Diagnóstico preliminar de frenos. Presupuesto estimado: $2,500 MXN."
          placeholderTextColor={Colors.textMuted}
          multiline
          numberOfLines={3}
          value={quoteDetails}
          onChangeText={setQuoteDetails}
        />

        {/* Botón Guardar */}
        <TouchableOpacity
          style={[styles.btnSubmit, submitting && styles.btnDisabled]}
          onPress={handleSubmit}
          disabled={submitting}
          activeOpacity={0.8}
        >
          {submitting ? (
            <ActivityIndicator color={Colors.bgSection} />
          ) : (
            <Text style={styles.btnSubmitText}>REGISTRAR VEHÍCULO</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Modal Selector de Clientes */}
      <Modal
        visible={isUserModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsUserModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Seleccionar Cliente</Text>
              <TouchableOpacity onPress={() => setIsUserModalVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.textLight} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.modalSearchInput}
              placeholder="Buscar por nombre o correo…"
              placeholderTextColor={Colors.textMuted}
              value={userSearch}
              onChangeText={setUserSearch}
              autoCapitalize="none"
            />

            {loadingUsers ? (
              <ActivityIndicator size="large" color={Colors.gold} style={{ marginVertical: 20 }} />
            ) : (
              <FlatList
                data={filteredUsers}
                keyExtractor={(item) => String(item.id)}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.userItem}
                    onPress={() => handleSelectUser(item)}
                  >
                    <Ionicons name="person-outline" size={20} color={Colors.gold} style={{ marginRight: 10 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.userName}>{item.name}</Text>
                      <Text style={styles.userEmail}>{item.email}</Text>
                    </View>
                  </TouchableOpacity>
                )}
                ListEmptyComponent={
                  <Text style={styles.emptyUsersText}>No se encontraron usuarios</Text>
                }
              />
            )}
          </View>
        </View>
      </Modal>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    marginVertical: Spacing.md,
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
    marginTop: 2,
  },
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    ...Shadows.card,
  },
  label: {
    color: Colors.textLight,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.medium,
    marginBottom: Spacing.xs,
  },
  input: {
    backgroundColor: Colors.bgInput,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    color: Colors.textWhite,
    fontSize: FontSize.base,
    fontFamily: Fonts.inter.regular,
    marginBottom: Spacing.lg,
  },
  inputError: {
    borderColor: Colors.danger,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  errorText: {
    color: Colors.danger,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.regular,
    marginTop: -Spacing.md,
    marginBottom: Spacing.md,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.bgElevated,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  switchLabel: {
    color: Colors.textWhite,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.medium,
  },
  switchSub: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.regular,
    marginTop: 2,
  },
  selectorContainer: {
    marginBottom: Spacing.lg,
  },
  userPickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgInput,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  userPickerText: {
    flex: 1,
    color: Colors.textWhite,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.regular,
    marginLeft: Spacing.sm,
  },
  btnSubmit: {
    backgroundColor: Colors.gold,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.sm,
    ...Shadows.gold,
  },
  btnDisabled: {
    opacity: 0.6,
  },
  btnSubmitText: {
    color: Colors.bgSection,
    fontSize: FontSize.base,
    fontFamily: Fonts.outfit.bold,
    letterSpacing: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.bgCard,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.xl,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  modalTitle: {
    color: Colors.textWhite,
    fontSize: FontSize.lg,
    fontFamily: Fonts.outfit.bold,
  },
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
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  userName: {
    color: Colors.textWhite,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.semiBold,
  },
  userEmail: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontFamily: Fonts.inter.regular,
    marginTop: 2,
  },
  emptyUsersText: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    textAlign: 'center',
    marginVertical: Spacing.xl,
  },
});

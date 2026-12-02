import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Image,
} from 'react-native';
import { Colors, FontSize, Radius, Spacing, Fonts, Shadows, Images } from '../../theme';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import { FormScreen } from '../../components/FormScreen';

export default function LoginScreen({ navigation }: any) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogin = async () => {
    const trimmedEmail = email.trim();
    const trimmedPassword = password;

    if (!trimmedEmail || !trimmedPassword) {
      setErrorMessage('Por favor ingresa correo y contraseña.');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      const user = await authService.login(trimmedEmail, trimmedPassword);
      await login(user);
    } catch (err) {
      setErrorMessage('Credenciales inválidas. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <FormScreen>
      <View style={styles.header}>
        <Image source={Images.logo} style={styles.logo} resizeMode="contain" />
        <Text style={styles.title}>CARS MORALES</Text>
        <Text style={styles.subtitle}>Taller Mecánico & Mantenimiento</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.formTitle}>Iniciar Sesión</Text>

        {errorMessage ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}

        <Text style={styles.label}>Correo Electrónico</Text>
        <TextInput
          style={styles.input}
          placeholder="ejemplo@correo.com"
          placeholderTextColor={Colors.textMuted}
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>Contraseña</Text>
        <TextInput
          style={styles.input}
          placeholder="••••••••"
          placeholderTextColor={Colors.textMuted}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity
          style={styles.btnPrimary}
          onPress={handleLogin}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color={Colors.bgSection} />
          ) : (
            <Text style={styles.btnPrimaryText}>ENTRAR</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.linkButton}
          onPress={() => navigation.navigate('Register')}
        >
          <Text style={styles.linkText}>
            ¿No tienes cuenta? <Text style={styles.linkHighlight}>Regístrate aquí</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgBody,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing['2xl'],
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: Radius.lg,
    marginBottom: Spacing.md,
  },
  title: {
    color: Colors.gold,
    fontSize: FontSize['2xl'],
    fontFamily: Fonts.outfit.bold,
    letterSpacing: 2,
  },
  subtitle: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.regular,
    marginTop: Spacing.xs,
  },
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    ...Shadows.card,
  },
  formTitle: {
    color: Colors.textWhite,
    fontSize: FontSize.lg,
    fontFamily: Fonts.inter.semiBold,
    marginBottom: Spacing.lg,
    textAlign: 'center',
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
  btnPrimary: {
    backgroundColor: Colors.gold,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.xs,
    ...Shadows.gold,
  },
  btnPrimaryText: {
    color: Colors.bgSection,
    fontSize: FontSize.base,
    fontFamily: Fonts.outfit.bold,
  },
  errorBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1,
    borderColor: Colors.danger,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  errorText: {
    color: Colors.danger,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.regular,
    textAlign: 'center',
  },
  linkButton: {
    marginTop: Spacing.lg,
    alignItems: 'center',
  },
  linkText: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    fontFamily: Fonts.inter.regular,
  },
  linkHighlight: {
    color: Colors.gold,
    fontFamily: Fonts.inter.semiBold,
  },
});

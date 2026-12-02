import React from 'react';
import { View, Image, StyleSheet, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { AuthNavigator } from './AuthNavigator';
import { AdminTabNavigator } from './AdminTabNavigator';
import { ClientTabNavigator } from './ClientTabNavigator';
import { MechanicStackNavigator } from './MechanicStackNavigator';
import { Colors, Images, Spacing } from '../theme';
import { navigationRef } from './navigationRef';
import { useRegisterPushToken } from '../hooks/useRegisterPushToken';

export const RootNavigator: React.FC = () => {
  const { user, isLoading } = useAuth();
  useRegisterPushToken();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Image
          source={Images.logo}
          style={styles.logo}
          resizeMode="contain"
        />
        <ActivityIndicator size="large" color={Colors.accent} style={styles.spinner} />
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef}>
      {!user ? (
        <AuthNavigator />
      ) : user.role === 'ADMIN' ? (
        <AdminTabNavigator />
      ) : user.role === 'MECHANIC' ? (
        <MechanicStackNavigator />
      ) : (
        <ClientTabNavigator />
      )}
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.bgBody,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 220,
    height: 80,
    marginBottom: Spacing.xl,
  },
  spinner: {
    marginTop: Spacing.md,
  },
});

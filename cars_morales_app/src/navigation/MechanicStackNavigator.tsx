import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { MechanicStackParamList } from './types';
import MechanicHomeScreen from '../screens/mechanic/MechanicHomeScreen';
import MechanicScannerScreen from '../screens/mechanic/MechanicScannerScreen';
import MechanicVehicleDetailScreen from '../screens/mechanic/MechanicVehicleDetailScreen';
import { Colors, Typography } from '../theme';

const Stack = createStackNavigator<MechanicStackParamList>();

export const MechanicStackNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      initialRouteName="MechanicHome"
      screenOptions={{
        headerStyle: {
          backgroundColor: Colors.bgSurface,
          borderBottomColor: Colors.border,
          borderBottomWidth: 1,
          elevation: 0,
          shadowOpacity: 0,
        },
        headerTintColor: Colors.textPrimary,
        headerTitleStyle: {
          fontWeight: Typography.fontWeights.bold,
          fontSize: Typography.fontSizes.sm,
          letterSpacing: 1,
        },
        cardStyle: {
          backgroundColor: Colors.bgBody,
        },
      }}
    >
      <Stack.Screen
        name="MechanicHome"
        component={MechanicHomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="MechanicScanner"
        component={MechanicScannerScreen}
        options={{ title: 'ESCÁNER DE PLACAS - TALLER' }}
      />
      <Stack.Screen
        name="MechanicVehicleDetail"
        component={MechanicVehicleDetailScreen}
        options={{ title: 'EXPEDIENTE EN BAHÍA' }}
      />
    </Stack.Navigator>
  );
};

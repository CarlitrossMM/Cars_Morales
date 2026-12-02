import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { AdminTabParamList, VehicleStackParamList } from './types';
import { Colors, Typography } from '../theme';

// Existing Screens / Placeholders for Admin
import VehicleListScreen from '../screens/VehicleListScreen';
import VehicleDetailScreen from '../screens/VehicleDetailScreen';
import VehicleRegisterScreen from '../screens/VehicleRegisterScreen';
import EvidenceCaptureScreen from '../screens/EvidenceCaptureScreen';
import AdminDashboardScreen from '../screens/AdminDashboardScreen';
import EmergencyAlertScreen from '../screens/EmergencyAlertScreen';
import ScannerScreen from '../screens/shared/ScannerScreen';
import AdminUsersScreen from '../screens/AdminUsersScreen';
import ProfileScreen from '../screens/ProfileScreen';

const VehicleStack = createStackNavigator<VehicleStackParamList>();

function VehicleStackNavigator() {
  return (
    <VehicleStack.Navigator
      initialRouteName="VehicleList"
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
      <VehicleStack.Screen
        name="VehicleList"
        component={VehicleListScreen}
        options={{ title: 'DIRECTORIO DE VEHÍCULOS' }}
      />
      <VehicleStack.Screen
        name="VehicleDetail"
        component={VehicleDetailScreen}
        options={{ title: 'EXPEDIENTE TÉCNICO' }}
      />
      <VehicleStack.Screen
        name="VehicleRegister"
        component={VehicleRegisterScreen}
        options={{ title: 'REGISTRAR VEHÍCULO' }}
      />
      <VehicleStack.Screen
        name="EvidenceCapture"
        component={EvidenceCaptureScreen}
        options={{ title: 'CAPTURA DE EVIDENCIA' }}
      />
    </VehicleStack.Navigator>
  );
}

const Tab = createBottomTabNavigator<AdminTabParamList>();

export const AdminTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      initialRouteName="VehiclesTab"
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'help-circle-outline';

          if (route.name === 'DashboardTab') {
            iconName = focused ? 'stats-chart' : 'stats-chart-outline';
          } else if (route.name === 'VehiclesTab') {
            iconName = focused ? 'car-sport' : 'car-sport-outline';
          } else if (route.name === 'ScannerTab') {
            iconName = focused ? 'scan' : 'scan-outline';
          } else if (route.name === 'UsersTab') {
            iconName = focused ? 'people' : 'people-outline';
          } else if (route.name === 'AlertsTab') {
            iconName = focused ? 'warning' : 'warning-outline';
          } else if (route.name === 'ProfileTab') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: Colors.accent,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarStyle: {
          backgroundColor: Colors.bgSurface,
          borderTopColor: Colors.border,
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 8,
          paddingTop: 6,
        },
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
      })}
    >
      <Tab.Screen
        name="DashboardTab"
        component={AdminDashboardScreen}
        options={{ title: 'Dashboard' }}
      />
      <Tab.Screen
        name="VehiclesTab"
        component={VehicleStackNavigator}
        options={{ title: 'Vehículos', headerShown: false }}
      />
      <Tab.Screen
        name="ScannerTab"
        component={ScannerScreen}
        options={{ title: 'Scanner' }}
      />
      <Tab.Screen
        name="UsersTab"
        component={AdminUsersScreen}
        options={{ title: 'Usuarios' }}
      />
      <Tab.Screen
        name="AlertsTab"
        component={EmergencyAlertScreen}
        options={{ title: 'Alertas' }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{ title: 'Perfil' }}
      />
    </Tab.Navigator>
  );
};

import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { ClientTabParamList } from './types';
import { Colors, Typography } from '../theme';

// Existing Screens / Placeholders for Client
import ClientVehicleScreen from '../screens/ClientVehicleScreen';
import HelpRequestScreen from '../screens/HelpRequestScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator<ClientTabParamList>();

export const ClientTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      initialRouteName="ClientVehiclesTab"
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'help-circle-outline';

          if (route.name === 'ClientVehiclesTab') {
            iconName = focused ? 'car-sport' : 'car-sport-outline';
          } else if (route.name === 'HelpTab') {
            iconName = focused ? 'navigate' : 'navigate-outline';
          } else if (route.name === 'NotificationsTab') {
            iconName = focused ? 'notifications' : 'notifications-outline';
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
        name="ClientVehiclesTab"
        component={ClientVehicleScreen}
        options={{ title: 'Mis Autos' }}
      />
      <Tab.Screen
        name="HelpTab"
        component={HelpRequestScreen}
        options={{ title: 'Auxilio Vial' }}
      />
      <Tab.Screen
        name="NotificationsTab"
        component={NotificationsScreen}
        options={{ title: 'Avisos' }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{ title: 'Perfil' }}
      />
    </Tab.Navigator>
  );
};

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserData {
  id: number;
  name: string;
  email: string;
  role: 'ADMIN' | 'CLIENT' | 'MECHANIC';
  wearablePin?: string;
  fcmToken?: string;
}

export interface AuthContextValue {
  user: UserData | null;
  isLoading: boolean;
  login: (userData: UserData) => Promise<void>;
  logout: () => Promise<void>;
  isAdmin: boolean;
  isClient: boolean;
  isMechanic: boolean;
}

const STORAGE_KEY = '@cars_morales_user';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          setUser(JSON.parse(raw));
        }
      } catch (err) {
        console.warn('Error loading auth user from storage:', err);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const login = async (userData: UserData) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
      setUser(userData);
    } catch (err) {
      console.error('Error saving user to storage:', err);
      setUser(userData);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      setUser(null);
    } catch (err) {
      console.error('Error removing user from storage:', err);
      setUser(null);
    }
  };

  const isAdmin = user?.role === 'ADMIN';
  const isClient = user?.role === 'CLIENT';
  const isMechanic = user?.role === 'MECHANIC';

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, isAdmin, isClient, isMechanic }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

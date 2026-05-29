import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AppNavigator from './src/navigation/AppNavigator';
import useStore from './src/store/useStore';
import { authAPI } from './src/services/api';
import wsService from './src/services/websocket';

export default function App() {
  const { setAuth, setPrices } = useStore();

  useEffect(() => {
    restoreSession();
    wsService.connect();
    const unsubPrices = wsService.on('prices', (data) => {
      if (data?.crypto || data?.stocks) setPrices(data);
    });
    return () => {
      unsubPrices?.();
      wsService.disconnect();
    };
  }, []);

  async function restoreSession() {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      if (token) {
        const user = await authAPI.me();
        setAuth(user, token);
      }
    } catch {
      await AsyncStorage.removeItem('auth_token');
    }
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" backgroundColor="#0A0E1A" />
      <AppNavigator />
    </SafeAreaProvider>
  );
}

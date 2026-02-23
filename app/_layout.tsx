import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAppStore } from '../store/useAppStore';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { loadOnboarding, loadSettings, loadGallery, setReady } = useAppStore();

  useEffect(() => {
    async function init() {
      await Promise.all([
        loadOnboarding(),
        loadSettings(),
        loadGallery(),
      ]);
      setReady();
      await SplashScreen.hideAsync();
    }
    init();
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: '#DA1717' },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="camera" />
        <Stack.Screen name="preview" />
        <Stack.Screen name="gallery" />
        <Stack.Screen name="gallery/[id]" />
        <Stack.Screen name="settings" />
      </Stack>
    </SafeAreaProvider>
  );
}

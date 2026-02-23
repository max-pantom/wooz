import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useAppStore } from '../store/useAppStore';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { loadOnboarding, loadSettings, loadGallery } = useAppStore();

  useEffect(() => {
    async function init() {
      await Promise.all([
        loadOnboarding(),
        loadSettings(),
        loadGallery(),
      ]);
      await SplashScreen.hideAsync();
    }
    init();
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: '#E53935' },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="camera" />
        <Stack.Screen name="preview" />
        <Stack.Screen name="gallery" />
        <Stack.Screen name="settings" />
      </Stack>
    </>
  );
}

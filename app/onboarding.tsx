import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { useCameraPermissions } from 'expo-camera';
import { useAppStore } from '../store/useAppStore';
import { colors, typography, spacing } from '../constants/theme';
import { selectionTick } from '../utils/haptics';

export default function OnboardingScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const { completeOnboarding } = useAppStore();
  const [step, setStep] = useState<'splash' | 'camera' | 'done'>('splash');

  const handleGetStarted = () => {
    selectionTick();
    setStep('camera');
  };

  const handleRequestCamera = async () => {
    selectionTick();
    const result = await requestPermission();
    if (result.granted) {
      setStep('done');
      await completeOnboarding();
      router.replace('/camera');
    }
  };

  const handleOpenSettings = () => {
    selectionTick();
    Linking.openSettings();
  };

  useEffect(() => {
    if (step === 'camera' && permission?.granted) {
      completeOnboarding().then(() => router.replace('/camera'));
    }
  }, [step, permission?.granted]);

  if (step === 'splash') {
    return (
      <View style={styles.container}>
        <Text style={styles.brand}>Wooz</Text>
        <Text style={styles.tagline}>A fast toy camera with a physical feel</Text>
        <Pressable
          onPress={handleGetStarted}
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
          accessibilityLabel="Get started"
        >
          <Text style={styles.buttonText}>Get started</Text>
        </Pressable>
      </View>
    );
  }

  if (step === 'camera' && permission && !permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Camera access</Text>
        <Text style={styles.copy}>
          Wooz needs camera access to take photos. We never upload or share your
          photos.
        </Text>
        {permission?.canAskAgain ? (
          <Pressable
            onPress={handleRequestCamera}
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
            ]}
            accessibilityLabel="Allow camera"
          >
            <Text style={styles.buttonText}>Allow camera</Text>
          </Pressable>
        ) : (
          <>
            <Text style={styles.deniedCopy}>
              Camera access was denied. Open Settings to enable it.
            </Text>
            <Pressable
              onPress={handleOpenSettings}
              style={({ pressed }) => [
                styles.button,
                pressed && styles.buttonPressed,
              ]}
              accessibilityLabel="Open settings"
            >
              <Text style={styles.buttonText}>Open settings</Text>
            </Pressable>
          </>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.brand}>Wooz</Text>
      <Text style={styles.tagline}>Opening camera…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
    padding: spacing.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brand: {
    fontSize: typography.sizes.huge,
    fontWeight: typography.weights.bold,
    color: colors.white,
    marginBottom: spacing.md,
  },
  tagline: {
    fontSize: typography.sizes.lg,
    color: colors.offWhite,
    textAlign: 'center',
    marginBottom: spacing.xxl,
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.white,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  copy: {
    fontSize: typography.sizes.base,
    color: colors.offWhite,
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: 24,
  },
  deniedCopy: {
    fontSize: typography.sizes.base,
    color: colors.secondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  button: {
    backgroundColor: colors.secondary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: 12,
    minWidth: 200,
    alignItems: 'center',
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.black,
  },
});

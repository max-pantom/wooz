import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppStore } from '../store/useAppStore';
import { colors, typography } from '../constants/theme';

export default function Index() {
  const router = useRouter();
  const { onboardingComplete } = useAppStore();

  useEffect(() => {
    if (onboardingComplete) {
      router.replace('/camera');
    } else {
      router.replace('/onboarding');
    }
  }, [onboardingComplete]);

  return (
    <View style={styles.container}>
      <Text style={styles.brand}>Wooz</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    fontSize: typography.sizes.huge,
    fontWeight: typography.weights.bold,
    color: colors.white,
  },
});

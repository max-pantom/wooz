import { View, Text, StyleSheet } from 'react-native';
import { Redirect } from 'expo-router';
import { useAppStore } from '../store/useAppStore';
import { colors, typography } from '../constants/theme';

export default function Index() {
  const { onboardingComplete, isReady } = useAppStore();

  if (!isReady) {
    return (
      <View style={styles.container}>
        <Text style={styles.brand}>Wooz</Text>
      </View>
    );
  }

  if (onboardingComplete) {
    return <Redirect href="/camera" />;
  }
  return <Redirect href="/onboarding" />;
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

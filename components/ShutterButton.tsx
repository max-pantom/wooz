import React, { useCallback } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '../store/useAppStore';

interface ShutterButtonProps {
  onPress: () => void;
  disabled?: boolean;
}

export function ShutterButton({ onPress, disabled }: ShutterButtonProps) {
  const { settings } = useAppStore();

  const handlePressIn = useCallback(() => {
    if (settings.hapticsEnabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, [settings.hapticsEnabled]);

  const handlePress = useCallback(() => {
    if (disabled) return;
    if (settings.hapticsEnabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    onPress();
  }, [onPress, disabled, settings.hapticsEnabled]);

  return (
    <Pressable
      onPressIn={handlePressIn}
      onPress={handlePress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.outer,
        pressed && styles.outerPressed,
      ]}
      accessibilityLabel="Capture photo"
      accessibilityRole="button"
    >
      <View style={[styles.inner, pressed && styles.innerPressed]} />
    </Pressable>
  );
}

const SIZE = 88;
const INNER_SIZE = 72;

const styles = StyleSheet.create({
  outer: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: '#FFFFFF',
    borderWidth: 6,
    borderColor: '#0D0D0D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerPressed: {
    transform: [{ scale: 0.95 }],
  },
  inner: {
    width: INNER_SIZE,
    height: INNER_SIZE,
    borderRadius: INNER_SIZE / 2,
    backgroundColor: '#E53935',
  },
  innerPressed: {
    transform: [{ scale: 0.92 }],
  },
});

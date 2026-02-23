import React, { useCallback, useRef } from 'react';
import { Pressable, StyleSheet, View, Animated } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '../store/useAppStore';

interface ShutterButtonProps {
  onPress: () => void;
  disabled?: boolean;
}

export function ShutterButton({ onPress, disabled }: ShutterButtonProps) {
  const { settings } = useAppStore();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = useCallback(() => {
    if (settings.hapticsEnabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    Animated.spring(scaleAnim, {
      toValue: 0.92,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  }, [settings.hapticsEnabled, scaleAnim]);

  const handlePressOut = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 8,
    }).start();
  }, [scaleAnim]);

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
      onPressOut={handlePressOut}
      onPress={handlePress}
      disabled={disabled}
      style={styles.outer}
      accessibilityLabel="Capture photo"
      accessibilityRole="button"
    >
      <Animated.View style={[styles.inner, { transform: [{ scale: scaleAnim }] }]}>
        <View style={styles.plusContainer}>
          <View style={styles.plusVertical} />
          <View style={styles.plusHorizontal} />
        </View>
      </Animated.View>
    </Pressable>
  );
}

const SIZE = 120;
const PLUS_BAR = 6;
const PLUS_LENGTH = 50;
const PLUS_OFFSET = (PLUS_LENGTH - PLUS_BAR) / 2;

const styles = StyleSheet.create({
  outer: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: '#FFEA2A',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 8,
  },
  plusContainer: {
    width: PLUS_LENGTH,
    height: PLUS_LENGTH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusVertical: {
    position: 'absolute',
    left: PLUS_OFFSET,
    top: 0,
    width: PLUS_BAR,
    height: PLUS_LENGTH,
    borderRadius: 3,
    backgroundColor: '#3F3F3F',
  },
  plusHorizontal: {
    position: 'absolute',
    left: 0,
    top: PLUS_OFFSET,
    width: PLUS_LENGTH,
    height: PLUS_BAR,
    borderRadius: 3,
    backgroundColor: '#3F3F3F',
  },
});

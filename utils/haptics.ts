import * as Haptics from 'expo-haptics';
import { useAppStore } from '../store/useAppStore';

export function lightImpact() {
  if (useAppStore.getState().settings.hapticsEnabled) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }
}

export function heavyImpact() {
  if (useAppStore.getState().settings.hapticsEnabled) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  }
}

export function successHaptic() {
  if (useAppStore.getState().settings.hapticsEnabled) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }
}

export function selectionTick() {
  if (useAppStore.getState().settings.hapticsEnabled) {
    Haptics.selectionAsync();
  }
}

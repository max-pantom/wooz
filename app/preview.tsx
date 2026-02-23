import { useLocalSearchParams, useRouter } from 'expo-router';
import { View, Image, Text, StyleSheet, Pressable, Share as RNShare, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  copyAsync,
  getInfoAsync,
  makeDirectoryAsync,
  documentDirectory,
} from 'expo-file-system/legacy';
import { useAppStore } from '../store/useAppStore';
import { colors, typography, spacing } from '../constants/theme';
import { successHaptic, selectionTick } from '../utils/haptics';

export default function PreviewScreen() {
  const { uri, width, height, cameraType } = useLocalSearchParams<{
    uri: string;
    width: string;
    height: string;
    cameraType: string;
  }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { addPhoto, settings } = useAppStore();

  if (!uri) {
    router.back();
    return null;
  }

  const handleSave = async () => {
    selectionTick();
    if (!documentDirectory) {
      Alert.alert('Error', 'Unable to access storage');
      return;
    }
    try {
      const filename = `wooz_${Date.now()}.jpg`;
      const dir = `${documentDirectory}wooz_photos`;
      const exists = await getInfoAsync(dir);
      if (!exists.exists) {
        await makeDirectoryAsync(dir, { intermediates: true });
      }
      const destUri = `${dir}/${filename}`;
      await copyAsync({ from: uri, to: destUri });

      const record = {
        id: `photo_${Date.now()}`,
        uri: destUri,
        createdAt: Date.now(),
        width: parseInt(width || '0', 10),
        height: parseInt(height || '0', 10),
        cameraType: (cameraType as 'front' | 'back') || 'back',
      };
      await addPhoto(record);
      successHaptic();
    } catch (e) {
      console.error('Save failed:', e);
      Alert.alert('Save failed', e instanceof Error ? e.message : 'Could not save photo');
    }
  };

  const handleShare = async () => {
    selectionTick();
    try {
      await RNShare.share({
        url: uri,
        message: 'Photo from Wooz',
      });
    } catch (e) {
      // ignore
    }
  };

  const handleRetake = () => {
    selectionTick();
    router.back();
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <Image
        source={{ uri }}
        style={StyleSheet.absoluteFill}
        resizeMode="contain"
      />

      <View style={[styles.controls, { paddingBottom: insets.bottom + spacing.lg }]}>
        <Pressable
          onPress={handleSave}
          style={({ pressed }) => [styles.primaryButton, pressed && styles.buttonPressed]}
          accessibilityLabel="Save photo"
        >
          <Text style={styles.primaryButtonText}>Save</Text>
        </Pressable>

        <Pressable
          onPress={handleShare}
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.buttonPressed]}
          accessibilityLabel="Share photo"
        >
          <Text style={styles.secondaryButtonText}>Share</Text>
        </Pressable>

        <Pressable
          onPress={handleRetake}
          style={({ pressed }) => [styles.tertiaryButton, pressed && styles.buttonPressed]}
          accessibilityLabel="Retake photo"
        >
          <Text style={styles.tertiaryButtonText}>Retake</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.black,
  },
  controls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  primaryButton: {
    backgroundColor: colors.secondary,
    paddingVertical: spacing.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.black,
  },
  secondaryButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: spacing.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.white,
  },
  tertiaryButton: {
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  tertiaryButtonText: {
    fontSize: typography.sizes.base,
    color: colors.offWhite,
  },
  buttonPressed: {
    opacity: 0.9,
  },
});

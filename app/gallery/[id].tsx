import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  View,
  Image,
  Text,
  StyleSheet,
  Pressable,
  Share as RNShare,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as MediaLibrary from 'expo-media-library';
import { useAppStore } from '../../store/useAppStore';
import { colors, typography, spacing } from '../../constants/theme';
import { selectionTick, successHaptic } from '../../utils/haptics';

export default function PhotoDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { gallery, removePhoto } = useAppStore();

  const photo = gallery.find((p) => p.id === id);

  if (!photo) {
    router.back();
    return null;
  }

  const handleExport = async () => {
    selectionTick();
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Photo library access',
          'Wooz needs access to save photos to your device. Open Settings to enable.',
          [{ text: 'OK' }]
        );
        return;
      }
      await MediaLibrary.saveToLibraryAsync(photo.uri);
      successHaptic();
    } catch (e) {
      // ignore
    }
  };

  const handleShare = async () => {
    selectionTick();
    try {
      await RNShare.share({
        url: photo.uri,
        message: 'Photo from Wooz',
      });
    } catch (e) {
      // ignore
    }
  };

  const handleDelete = () => {
    selectionTick();
    Alert.alert(
      'Delete photo',
      'Remove this photo from your gallery?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            removePhoto(photo.id);
            router.back();
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.photoFrame}>
        <Image
          source={{ uri: photo.uri }}
          style={styles.photo}
          resizeMode="contain"
        />
      </View>

      <View style={[styles.actions, { paddingBottom: insets.bottom + spacing.lg }]}>
        <Pressable
          onPress={handleExport}
          style={({ pressed }) => [styles.primaryButton, pressed && styles.buttonPressed]}
          accessibilityLabel="Export to device"
        >
          <Text style={styles.primaryButtonText}>Export</Text>
        </Pressable>
        <Pressable
          onPress={handleShare}
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.buttonPressed]}
          accessibilityLabel="Share photo"
        >
          <Text style={styles.secondaryButtonText}>Share</Text>
        </Pressable>
        <Pressable
          onPress={handleDelete}
          style={({ pressed }) => [styles.tertiaryButton, pressed && styles.buttonPressed]}
          accessibilityLabel="Delete photo"
        >
          <Text style={styles.tertiaryButtonText}>Delete</Text>
        </Pressable>
      </View>

      <Pressable
        style={[styles.backButton, { top: insets.top + spacing.sm }]}
        onPress={() => {
          selectionTick();
          router.back();
        }}
        accessibilityLabel="Back to gallery"
      >
        <Text style={styles.backText}>←</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.casing,
  },
  photoFrame: {
    flex: 1,
    margin: spacing.md,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.secondary,
    backgroundColor: colors.black,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  actions: {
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
  backButton: {
    position: 'absolute',
    left: spacing.md,
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontSize: 28,
    color: colors.white,
  },
});

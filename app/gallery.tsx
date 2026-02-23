import { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Image,
  ScrollView,
  Dimensions,
  Share as RNShare,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as MediaLibrary from 'expo-media-library';
import { useAppStore } from '../store/useAppStore';
import { colors, typography, spacing } from '../constants/theme';
import { selectionTick, successHaptic } from '../utils/haptics';

const { width } = Dimensions.get('window');
const COLS = 3;
const GAP = 4;
const SIZE = (width - GAP * (COLS + 1)) / COLS;

export default function GalleryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { gallery, removePhoto } = useAppStore();

  const handleExport = async (photoUri: string) => {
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
      await MediaLibrary.saveToLibraryAsync(photoUri);
      successHaptic();
    } catch (e) {
      // ignore
    }
  };

  const handleShare = async (photoUri: string) => {
    selectionTick();
    try {
      await RNShare.share({
        url: photoUri,
        message: 'Photo from Wooz',
      });
    } catch (e) {
      // ignore
    }
  };

  const handleDelete = (id: string) => {
    selectionTick();
    Alert.alert(
      'Delete photo',
      'Remove this photo from your gallery?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => removePhoto(id),
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: (typeof gallery)[0] }) => (
    <Pressable
      style={styles.thumb}
      key={item.id}
      onPress={() => {
        selectionTick();
        // For v0, we could open a detail view - for now just show actions
        Alert.alert(
          'Photo',
          undefined,
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Export', onPress: () => handleExport(item.uri) },
            { text: 'Share', onPress: () => handleShare(item.uri) },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: () => handleDelete(item.id),
            },
          ]
        );
      }}
    >
      <Image source={{ uri: item.uri }} style={styles.thumbImage} resizeMode="cover" />
    </Pressable>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable
          onPress={() => {
            selectionTick();
            router.back();
          }}
          style={styles.backButton}
          accessibilityLabel="Back"
        >
          <Text style={styles.backText}>←</Text>
        </Pressable>
        <Text style={styles.title}>Gallery</Text>
      </View>

      {gallery.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No photos yet</Text>
          <Text style={styles.emptySubtext}>Take a photo to get started</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.grid}>
          {gallery.map((item) => (
            <View key={item.id} style={styles.thumbWrap}>
              {renderItem({ item })}
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  backButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontSize: 28,
    color: colors.white,
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.white,
  },
  grid: {
    padding: GAP,
    paddingBottom: spacing.xxl,
  },
  row: {
    gap: GAP,
    marginBottom: GAP,
  },
  thumb: {
    width: SIZE,
    height: SIZE,
    borderRadius: 8,
    overflow: 'hidden',
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.white,
    marginBottom: spacing.sm,
  },
  emptySubtext: {
    fontSize: typography.sizes.base,
    color: colors.offWhite,
  },
});

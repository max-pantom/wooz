import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Image,
  ScrollView,
  Dimensions,
  FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '../../store/useAppStore';
import { colors, typography, spacing } from '../../constants/theme';
import { selectionTick } from '../../utils/haptics';

const { width } = Dimensions.get('window');
const COLS = 3;
const GAP = 6;
const SIZE = (width - GAP * (COLS + 1)) / COLS;

export default function GalleryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { gallery } = useAppStore();

  const openPhoto = (id: string) => {
    selectionTick();
    router.push(`/gallery/${id}`);
  };

  const renderItem = ({ item }: { item: (typeof gallery)[0] }) => (
    <Pressable
      style={({ pressed }) => [styles.thumb, pressed && styles.thumbPressed]}
      onPress={() => openPhoto(item.id)}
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
        <FlatList
          data={gallery}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          numColumns={COLS}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.row}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.casing,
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
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  thumbPressed: {
    opacity: 0.9,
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

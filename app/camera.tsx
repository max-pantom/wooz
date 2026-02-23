import { useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ShutterButton } from '../components/ShutterButton';
import { useAppStore } from '../store/useAppStore';
import { colors, spacing } from '../constants/theme';
import { selectionTick } from '../utils/haptics';

export default function CameraScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [flash, setFlash] = useState<'off' | 'on' | 'auto'>('off');
  const [grid, setGrid] = useState(true);
  const [isCapturing, setIsCapturing] = useState(false);
  const { settings, gallery } = useAppStore();

  const toggleFacing = useCallback(() => {
    selectionTick();
    setFacing((f) => (f === 'back' ? 'front' : 'back'));
  }, []);

  const toggleFlash = useCallback(() => {
    selectionTick();
    setFlash((f) => {
      if (f === 'off') return 'on';
      if (f === 'on') return 'auto';
      return 'off';
    });
  }, []);

  const toggleGrid = useCallback(() => {
    selectionTick();
    setGrid((g) => !g);
  }, []);

  const handleCapture = useCallback(async () => {
    if (!cameraRef.current || !permission?.granted || isCapturing) return;
    setIsCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.9,
        base64: false,
      });
      if (photo?.uri) {
        router.push({
          pathname: '/preview',
          params: {
            uri: photo.uri,
            width: photo.width,
            height: photo.height,
            cameraType: facing,
          },
        });
      }
    } catch (e) {
      // ignore
    } finally {
      setIsCapturing(false);
    }
  }, [permission?.granted, facing, isCapturing]);

  const openGallery = useCallback(() => {
    selectionTick();
    router.push('/gallery');
  }, []);

  const openSettings = useCallback(() => {
    selectionTick();
    router.push('/settings');
  }, []);

  if (!permission) {
    return null;
  }

  if (!permission.granted) {
    return (
      <View style={styles.denied}>
        <Pressable
          onPress={requestPermission}
          style={styles.deniedButton}
          accessibilityLabel="Request camera permission"
        >
          <View style={styles.deniedButtonInner} />
        </Pressable>
      </View>
    );
  }

  const lastPhoto = gallery[0];

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing={facing}
        flash={flash}
      >
        {grid && settings.gridEnabled && (
          <View style={styles.grid} pointerEvents="none">
            <View style={styles.gridLineH1} />
            <View style={styles.gridLineH2} />
            <View style={styles.gridLineV1} />
            <View style={styles.gridLineV2} />
          </View>
        )}
      </CameraView>

      {/* Top controls */}
      <View style={[styles.topBar, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable
          onPress={toggleFlash}
          style={styles.iconButton}
          accessibilityLabel={`Flash ${flash}`}
        >
          <Text style={styles.iconButtonText}>
            {flash === 'off' ? '⚡' : flash === 'on' ? '⚡' : 'A'}
          </Text>
        </Pressable>
        <Pressable
          onPress={toggleFacing}
          style={styles.iconButton}
          accessibilityLabel="Switch camera"
        >
          <Text style={styles.iconButtonText}>🔄</Text>
        </Pressable>
        <Pressable
          onPress={toggleGrid}
          style={styles.iconButton}
          accessibilityLabel={`Grid ${grid ? 'on' : 'off'}`}
        >
          <Text style={styles.iconButtonText}>⊞</Text>
        </Pressable>
      </View>

      {/* Bottom controls */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + spacing.lg }]}>
        <Pressable
          onPress={openGallery}
          style={styles.thumbnailButton}
          accessibilityLabel="Open gallery"
        >
          {lastPhoto ? (
            <Image
              source={{ uri: lastPhoto.uri }}
              style={styles.thumbnail}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.thumbnailPlaceholder} />
          )}
        </Pressable>

        <ShutterButton onPress={handleCapture} disabled={isCapturing} />

        <Pressable
          onPress={openSettings}
          style={styles.iconButton}
          accessibilityLabel="Settings"
        >
          <Text style={styles.iconButtonText}>⚙</Text>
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
  denied: {
    flex: 1,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deniedButton: {
    padding: spacing.xl,
  },
  deniedButtonInner: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.secondary,
  },
  grid: {
    ...StyleSheet.absoluteFillObject,
  },
  gridLineH1: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '33.33%',
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  gridLineH2: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '66.66%',
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  gridLineV1: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '33.33%',
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  gridLineV2: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '66.66%',
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonText: {
    fontSize: 24,
    color: colors.white,
  },
  thumbnailButton: {
    width: 48,
    height: 48,
    borderRadius: 8,
  },
  thumbnail: {
    width: 48,
    height: 48,
    borderRadius: 8,
  },
  thumbnailPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
});


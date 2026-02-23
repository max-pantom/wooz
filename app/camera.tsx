import { useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Image,
  Platform,
  PanResponder,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ShutterButton } from '../components/ShutterButton';
import { useAppStore } from '../store/useAppStore';
import { colors, spacing } from '../constants/theme';
import { selectionTick } from '../utils/haptics';

const FRAME_PADDING = 12;
const SCREEN_RADIUS = 24;
const BOTTOM_BAR_HEIGHT = 140;

const MIN_ZOOM = 0;
const MAX_ZOOM = 1;
const DIAL_RANGE = 56;
const STRIPE_HEIGHT = 11;
const STRIPE_PATTERN = [0.4, 0.3, 0.2, 0.1, 0, 0, 0.1, 0.2, 0.3, 0.4];
const STRIPE_CYCLES = 8;

function zoomToDisplay(zoom: number) {
  return (1 + zoom).toFixed(1);
}

export default function CameraScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [zoom, setZoom] = useState(0);
  const [isCapturing, setIsCapturing] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const { settings, gallery } = useAppStore();

  const dialTranslateY = useRef(new Animated.Value(0)).current;
  const baseTranslateYRef = useRef(0);
  const zoomRef = useRef(0);
  zoomRef.current = zoom;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        selectionTick();
        dialTranslateY.stopAnimation();
        baseTranslateYRef.current = -zoomRef.current * DIAL_RANGE;
      },
      onPanResponderMove: (_, gestureState) => {
        const { dy } = gestureState;
        const currentY = baseTranslateYRef.current + dy;
        const clampedY = Math.max(-DIAL_RANGE, Math.min(0, currentY));
        dialTranslateY.setValue(clampedY);
        const newZoom = -clampedY / DIAL_RANGE;
        setZoom(newZoom);
      },
      onPanResponderRelease: (_, gestureState) => {
        const { dy, vy } = gestureState;
        const currentY = baseTranslateYRef.current + dy;
        const clampedY = Math.max(-DIAL_RANGE, Math.min(0, currentY));
        const newZoom = -clampedY / DIAL_RANGE;
        setZoom(newZoom);
        baseTranslateYRef.current = clampedY;

        const momentum = vy * 12;
        const targetY = Math.max(-DIAL_RANGE, Math.min(0, clampedY + momentum));
        Animated.spring(dialTranslateY, {
          toValue: targetY,
          useNativeDriver: true,
          tension: 80,
          friction: 12,
        }).start(() => {
          const finalZoom = -targetY / DIAL_RANGE;
          setZoom(finalZoom);
          baseTranslateYRef.current = targetY;
        });
      },
    })
  ).current;

  const handleCapture = useCallback(async () => {
    if (!cameraRef.current || !permission?.granted || isCapturing || !cameraReady) return;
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
  }, [permission?.granted, facing, isCapturing, cameraReady]);

  const openGallery = useCallback(() => {
    selectionTick();
    router.push('/gallery');
  }, []);

  const toggleFacing = useCallback(() => {
    selectionTick();
    setFacing((f) => (f === 'back' ? 'front' : 'back'));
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
    <View style={[styles.deviceBody, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      {/* Top bezel - speaker grill hint */}
      <View style={[styles.topBezel, { paddingTop: insets.top }]}>
        <View style={styles.speakerGrill} />
      </View>

      {/* White screen area - camera view (skeuomorphic cutout) */}
      <View style={styles.screenFrame}>
        <View style={styles.cameraWindow}>
          <CameraView
            ref={cameraRef}
            style={StyleSheet.absoluteFill}
            facing={facing}
            zoom={zoom}
            onCameraReady={() => setCameraReady(true)}
            autofocus="on"
          />
          {settings.gridEnabled && (
            <View style={styles.grid} pointerEvents="none">
              <View style={styles.gridLineH1} />
              <View style={styles.gridLineH2} />
              <View style={styles.gridLineV1} />
              <View style={styles.gridLineV2} />
            </View>
          )}
        </View>
        <Pressable
          style={[styles.flipButton, { top: spacing.sm }]}
          onPress={toggleFacing}
          accessibilityLabel="Switch camera"
        >
          <Text style={styles.flipIcon}>🔄</Text>
        </Pressable>
      </View>

      {/* Bottom control panel - physical device feel */}
      <View style={[styles.controlPanel, { paddingBottom: insets.bottom + spacing.md }]}>
        {/* Green zoom dial - slide up/down, stripes move with finger */}
        <View
          style={styles.zoomControl}
          {...panResponder.panHandlers}
          accessibilityLabel="Zoom dial"
          accessibilityHint="Slide up to zoom in, down to zoom out"
        >
          <View style={styles.zoomDialWindow}>
            <Animated.View
              style={[
                styles.zoomStripes,
                {
                  transform: [{ translateY: dialTranslateY }],
                },
              ]}
            >
              {Array.from({ length: STRIPE_PATTERN.length * STRIPE_CYCLES }, (_, i) => {
                const overlay = STRIPE_PATTERN[i % STRIPE_PATTERN.length];
                return (
                  <View key={i} style={styles.zoomStripeWrapper}>
                    <View style={styles.zoomStripeBase} />
                    <View style={[styles.zoomStripeOverlay, { opacity: overlay }]} />
                  </View>
                );
              })}
            </Animated.View>
          </View>
          <Text style={styles.zoomLabel}>{zoomToDisplay(zoom)}x</Text>
        </View>

        {/* Yellow capture - raised */}
        <ShutterButton onPress={handleCapture} disabled={isCapturing || !cameraReady} />

        {/* Purple recent - recessed */}
        <Pressable
          onPress={openGallery}
          style={({ pressed }) => [
            styles.recentButton,
            pressed && styles.controlPressed,
          ]}
          accessibilityLabel="Recent photo"
        >
          {lastPhoto ? (
            <Image
              source={{ uri: lastPhoto.uri }}
              style={styles.recentImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.recentPlaceholder} />
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  deviceBody: {
    flex: 1,
    backgroundColor: colors.casing,
  },
  denied: {
    flex: 1,
    backgroundColor: colors.casing,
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
  topBezel: {
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  speakerGrill: {
    width: 60,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  screenFrame: {
    flex: 1,
    marginHorizontal: FRAME_PADDING,
    marginBottom: FRAME_PADDING,
    backgroundColor: colors.white,
    borderRadius: SCREEN_RADIUS,
    borderWidth: 2,
    borderColor: colors.secondary,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  cameraWindow: {
    flex: 1,
    backgroundColor: colors.black,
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
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  gridLineH2: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '66.66%',
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  gridLineV1: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '33.33%',
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  gridLineV2: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '66.66%',
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  flipButton: {
    position: 'absolute',
    right: spacing.sm,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  flipIcon: {
    fontSize: 20,
    color: colors.white,
  },
  controlPanel: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    minHeight: BOTTOM_BAR_HEIGHT,
  },
  zoomControl: {
    width: 52,
    alignItems: 'center',
    paddingTop: 4,
  },
  zoomDialWindow: {
    width: 52,
    height: 88,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: '#00EF40',
    borderWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.15)',
    borderLeftColor: 'rgba(255,255,255,0.1)',
    borderRightColor: 'rgba(0,0,0,0.2)',
    borderBottomColor: 'rgba(0,0,0,0.25)',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
      },
      android: { elevation: 4 },
    }),
  },
  zoomStripes: {
    width: 52,
    paddingVertical: 200,
    borderRadius: 6,
    backgroundColor: '#00EF40',
  },
  zoomStripeWrapper: {
    width: '100%',
    height: STRIPE_HEIGHT,
    position: 'relative',
  },
  zoomStripeBase: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#00EF40',
  },
  zoomStripeOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000000',
  },
  controlPressed: {
    transform: [{ scale: 0.97 }],
  },
  zoomLabel: {
    fontSize: 10,
    color: colors.white,
    fontWeight: '700',
    marginTop: 4,
  },
  recentButton: {
    width: 56,
    height: 56,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: colors.recent,
    borderWidth: 2,
    borderTopColor: 'rgba(255,255,255,0.4)',
    borderLeftColor: 'rgba(255,255,255,0.3)',
    borderRightColor: 'rgba(0,0,0,0.2)',
    borderBottomColor: 'rgba(0,0,0,0.3)',
  },
  recentImage: {
    width: '100%',
    height: '100%',
  },
  recentPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
});

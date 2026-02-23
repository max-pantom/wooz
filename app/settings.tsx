import { View, Text, StyleSheet, Pressable, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '../store/useAppStore';
import { colors, typography, spacing } from '../constants/theme';
import { selectionTick } from '../utils/haptics';

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings } = useAppStore();

  const handleBack = () => {
    selectionTick();
    router.back();
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable
          onPress={handleBack}
          style={styles.backButton}
          accessibilityLabel="Back"
        >
          <Text style={styles.backText}>←</Text>
        </Pressable>
        <Text style={styles.title}>Settings</Text>
      </View>

      <View style={styles.section}>
        <View style={styles.row}>
          <Text style={styles.label}>Haptics</Text>
          <Switch
            value={settings.hapticsEnabled}
            onValueChange={(v) => {
              selectionTick();
              updateSettings({ hapticsEnabled: v });
            }}
            trackColor={{ false: colors.offWhite, true: colors.secondary }}
            thumbColor={colors.white}
          />
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Sound</Text>
          <Switch
            value={settings.soundEnabled}
            onValueChange={(v) => {
              selectionTick();
              updateSettings({ soundEnabled: v });
            }}
            trackColor={{ false: colors.offWhite, true: colors.secondary }}
            thumbColor={colors.white}
          />
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Grid default</Text>
          <Switch
            value={settings.gridEnabled}
            onValueChange={(v) => {
              selectionTick();
              updateSettings({ gridEnabled: v });
            }}
            trackColor={{ false: colors.offWhite, true: colors.secondary }}
            thumbColor={colors.white}
          />
        </View>
      </View>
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
    paddingBottom: spacing.lg,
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
  section: {
    backgroundColor: colors.offWhite,
    marginHorizontal: spacing.md,
    borderRadius: 12,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  label: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.black,
  },
});

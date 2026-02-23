import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ONBOARDING_KEY = '@wooz/onboarding_complete';
const SETTINGS_KEY = '@wooz/settings';
const GALLERY_INDEX_KEY = '@wooz/gallery_index';

export interface PhotoRecord {
  id: string;
  uri: string;
  createdAt: number;
  width: number;
  height: number;
  cameraType: 'front' | 'back';
}

export interface AppSettings {
  hapticsEnabled: boolean;
  soundEnabled: boolean;
  gridEnabled: boolean;
}

interface AppState {
  onboardingComplete: boolean;
  isReady: boolean;
  settings: AppSettings;
  gallery: PhotoRecord[];
  setOnboardingComplete: (complete: boolean) => void;
  setReady: () => void;
  loadOnboarding: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
  loadSettings: () => Promise<void>;
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>;
  loadGallery: () => Promise<void>;
  addPhoto: (photo: PhotoRecord) => Promise<void>;
  removePhoto: (id: string) => Promise<void>;
}

const defaultSettings: AppSettings = {
  hapticsEnabled: true,
  soundEnabled: true,
  gridEnabled: true,
};

export const useAppStore = create<AppState>((set, get) => ({
  onboardingComplete: false,
  isReady: false,
  settings: defaultSettings,
  gallery: [],

  setOnboardingComplete: (complete) => set({ onboardingComplete: complete }),
  setReady: () => set({ isReady: true }),

  loadOnboarding: async () => {
    try {
      const value = await AsyncStorage.getItem(ONBOARDING_KEY);
      set({ onboardingComplete: value === 'true' });
    } catch {
      set({ onboardingComplete: false });
    }
  },

  completeOnboarding: async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
      set({ onboardingComplete: true });
    } catch {}
  },

  loadSettings: async () => {
    try {
      const raw = await AsyncStorage.getItem(SETTINGS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AppSettings>;
        set({ settings: { ...defaultSettings, ...parsed } });
      }
    } catch {}
  },

  updateSettings: async (updates) => {
    const next = { ...get().settings, ...updates };
    set({ settings: next });
    try {
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    } catch {}
  },

  loadGallery: async () => {
    try {
      const raw = await AsyncStorage.getItem(GALLERY_INDEX_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PhotoRecord[];
        set({ gallery: parsed });
      } else {
        set({ gallery: [] });
      }
    } catch {
      set({ gallery: [] });
    }
  },

  addPhoto: async (photo) => {
    const next = [photo, ...get().gallery];
    set({ gallery: next });
    try {
      await AsyncStorage.setItem(GALLERY_INDEX_KEY, JSON.stringify(next));
    } catch {}
  },

  removePhoto: async (id) => {
    const next = get().gallery.filter((p) => p.id !== id);
    set({ gallery: next });
    try {
      await AsyncStorage.setItem(GALLERY_INDEX_KEY, JSON.stringify(next));
    } catch {}
  },
}));

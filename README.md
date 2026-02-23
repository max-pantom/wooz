# Wooz

A fast toy camera with a physical shutter feel and a bold red and yellow identity.

## Stack

- React Native with Expo
- Expo Router (file-based routing)
- Zustand (state)
- expo-camera, expo-media-library, expo-haptics, expo-file-system

## Screens

1. **Onboarding** – Brand splash, permission request
2. **Camera** – Full-screen preview, big shutter, flash/camera/grid toggles
3. **Preview** – Save, share, retake
4. **Gallery** – Grid of saved photos, export/share/delete
5. **Settings** – Haptics, sound, grid default toggles

## Design System

- **Primary**: Red `#E53935`
- **Secondary**: Yellow `#FFD54F`
- **Neutrals**: Black `#0D0D0D`, Off-white `#F5F5F0`

## Run

```bash
npm install --legacy-peer-deps
npx expo start
```

Then scan the QR code with Expo Go (iOS/Android).

For a development build:

```bash
npx expo prebuild
npx expo run:ios
# or
npx expo run:android
```

## Build (EAS)

```bash
npm install -g eas-cli
eas build --platform ios
eas build --platform android
```

## v0 Scope

- [x] Camera preview
- [x] Big shutter button with haptics
- [x] Tap to focus (via autofocus when supported)
- [x] Capture photo
- [x] Preview screen
- [x] Save to app gallery
- [x] Export to device gallery
- [x] Share
- [x] Permissions flow
- [x] Settings: haptics, sound, grid

## Not in v0

- Filters
- Accounts
- Cloud
- Video
- Editing suite

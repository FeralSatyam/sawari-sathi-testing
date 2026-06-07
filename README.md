# Sawari Sathi

Intracity bike and scooty ride-sharing platform for students in Kathmandu, Nepal.

## Stack

| Layer | Technology |
|-------|------------|
| Mobile | **Expo SDK 54** (React Native 0.81.5, React 19.1) |
| State | Redux Toolkit + RTK-style slices + Redux Persist |
| Navigation | React Navigation v7 |
| Backend | Node.js + Express + Socket.io |
| Database | MongoDB + Redis |

## Monorepo structure

```
sawari-sathi/
├── apps/
│   ├── passenger/    # Passenger Expo app
│   ├── driver/       # Driver Expo app
│   └── backend/      # REST API + WebSocket server
└── packages/
    ├── shared-ui/    # Shared React Native components
    ├── shared-utils/ # Helpers, validation, theme
    └── shared-types/ # JSDoc type definitions
```

## Prerequisites

- Node.js >= 20.19
- Yarn 1.22+
- Android Studio (for Android) or Xcode 16.1+ (for iOS)
- Expo Go app (for quick testing) or EAS development build (for full native features)

## Setup

```bash
# 1. Install dependencies
yarn install

# 2. Copy environment files
cp .env.example apps/backend/.env
cp .env.example apps/passenger/.env
cp .env.example apps/driver/.env

# 3. Fill in API keys in .env files (Google Maps, Sparrow SMS, etc.)
```

## Run

```bash
# Backend API (port 3000)
yarn backend:dev

# Passenger app
yarn passenger          # Expo dev server
yarn passenger:android  # Launch on Android

# Driver app
yarn driver
yarn driver:android
```

## SDK 54 dependency versions

Pinned and verified with `expo install`:

| Package | Version |
|---------|---------|
| expo | ~54.0.0 |
| react-native | 0.81.5 |
| react | 19.1.0 |
| react-native-reanimated | ~4.1.1 |
| react-native-worklets | 0.5.1 |
| react-native-gesture-handler | ~2.28.0 |
| react-native-screens | ~4.16.0 |
| react-native-safe-area-context | ~5.6.0 |
| react-native-maps | 1.20.1 |
| react-native-svg | 15.12.1 |

## Verify installation

```bash
# Check dependency health
yarn doctor:passenger
yarn doctor:driver

# Test Metro bundler
cd apps/passenger && npx expo export --platform android
cd apps/driver && npx expo export --platform android

# Test backend
curl http://localhost:3000/health
```

## Notes

- **Maps**: Google Maps API key is set via `EXPO_PUBLIC_GOOGLE_MAPS_KEY` and `app.json` android/ios config. For production builds, use `npx expo prebuild` + EAS Build.
- **Location**: Uses `expo-location` (Expo-native) instead of bare `react-native-geolocation-service`.
- **Monorepo**: Yarn workspaces with `nohoist` for React Native/Expo packages to avoid native module conflicts.
- **Backend dev mode**: Runs without MongoDB/Redis using in-memory fallbacks. OTP is logged to console when Sparrow SMS token is not set.

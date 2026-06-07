import Constants from 'expo-constants';
import { THEME } from '@sawari-sathi/shared-utils';

export { THEME };

const extra = Constants.expoConfig?.extra ?? Constants.manifest?.extra ?? {};

export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? extra.apiUrl ?? 'http://localhost:3000';

export const SOCKET_URL =
  process.env.EXPO_PUBLIC_SOCKET_URL ?? extra.socketUrl ?? 'http://localhost:3000';

export const GOOGLE_MAPS_KEY =
  process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY ?? extra.googleMapsKey ?? '';

export const LOCATION_UPDATE_INTERVAL_MS = 5000;
export const DRIVER_SEARCH_TIMEOUT_MS = 3 * 60 * 1000;
export const OTP_RESEND_SECONDS = 300;

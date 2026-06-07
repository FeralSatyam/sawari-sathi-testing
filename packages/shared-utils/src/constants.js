export const API_ENDPOINTS = {
  AUTH: {
    SEND_OTP: '/api/auth/send-otp',
    VERIFY_OTP: '/api/auth/verify-otp',
    REFRESH_TOKEN: '/api/auth/refresh-token',
    LOGOUT: '/api/auth/logout',
  },
  USERS: {
    ME: '/api/users/me',
    PROFILE: '/api/users/profile',
    LANGUAGE: '/api/users/language',
  },
  RIDES: {
    REQUEST: '/api/rides/request',
    FARE_ESTIMATE: '/api/rides/fare-estimate',
    NEARBY_DRIVERS: '/api/rides/nearby-drivers',
    HISTORY: '/api/rides/history',
    CANCEL: (id) => `/api/rides/${id}/cancel`,
    ACCEPT: (id) => `/api/rides/${id}/accept`,
    DECLINE: (id) => `/api/rides/${id}/decline`,
    STATUS: (id) => `/api/rides/${id}/status`,
    VERIFY_OTP: (id) => `/api/rides/${id}/verify-otp`,
  },
  DRIVERS: {
    STATUS: '/api/drivers/status',
    LOCATION: '/api/drivers/location',
    EARNINGS: '/api/drivers/earnings',
  },
  PAYMENTS: {
    ESEWA_INITIATE: '/api/payments/esewa/initiate',
    ESEWA_VERIFY: '/api/payments/esewa/verify',
    KHALTI_INITIATE: '/api/payments/khalti/initiate',
    KHALTI_VERIFY: '/api/payments/khalti/verify',
    CASH_CONFIRM: '/api/payments/cash/confirm',
  },
  KYC: {
    NID: '/api/kyc/nid',
    LICENCE: '/api/kyc/licence',
    BLUEBOOK: '/api/kyc/bluebook',
    VEHICLE_PHOTO: '/api/kyc/vehicle-photo',
    VEHICLE: '/api/kyc/vehicle',
    STATUS: '/api/kyc/status',
  },
  SAFETY: {
    SOS: '/api/safety/sos',
    DISPUTE: '/api/safety/dispute',
  },
  RATINGS: '/api/ratings',
};

export const FARE_CONSTANTS = {
  BASE_FARE: { bike: 55, scooty: 60, electric: 50 },
  PER_KM: { bike: 18, scooty: 20, electric: 15 },
  PLATFORM_FEE: 20,
  MAX_SURGE: 2.5,
};

export const TIER_THRESHOLDS = {
  silver: 50,
  gold: 150,
  platinum: 300,
};

export const MARKER_COLORS = {
  passenger: { primary: '#FF6B6B', secondary: '#EE5A5A' },
  driver: { primary: '#06D6A0', secondary: '#05C090' },
};

export const THEME = {
  COLORS: {
    primary: '#FF6B6B',
    secondary: '#06D6A0',
    background: '#F8F9FA',
    surface: '#FFFFFF',
    text: '#1A1A2E',
    textSecondary: '#6C757D',
    border: '#E9ECEF',
    error: '#E63946',
    warning: '#FFB703',
    success: '#06D6A0',
    danger: '#E63946',
    white: '#FFFFFF',
    black: '#000000',
    overlay: 'rgba(0,0,0,0.5)',
  },
  FONTS: {
    regular: 'System',
    medium: 'System',
    bold: 'System',
    sizes: { xs: 10, sm: 12, md: 14, lg: 16, xl: 20, xxl: 24, hero: 32 },
  },
  SPACING: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 },
  BORDER_RADIUS: { sm: 8, md: 12, lg: 16, xl: 24, full: 999 },
};

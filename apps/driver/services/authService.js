import api, { unwrapResponse } from './api';
import { API_ENDPOINTS } from '../constants/api';

export async function sendOtp(phone) {
  const response = await api.post(API_ENDPOINTS.AUTH.SEND_OTP, { phone });
  return unwrapResponse(response);
}

export async function verifyOtp(phone, otp) {
  const response = await api.post(API_ENDPOINTS.AUTH.VERIFY_OTP, {
    phone,
    otp,
    role: 'driver',
  });
  const data = unwrapResponse(response);
  return {
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
    user: data.user,
    isNewUser: data.isNewUser,
  };
}

export async function getProfile() {
  const response = await api.get(API_ENDPOINTS.USERS.ME);
  return unwrapResponse(response);
}

export async function logout() {
  const response = await api.post(API_ENDPOINTS.AUTH.LOGOUT);
  return unwrapResponse(response);
}

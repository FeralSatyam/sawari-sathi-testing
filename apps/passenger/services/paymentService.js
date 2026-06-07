import api, { unwrapResponse } from './api';
import { API_ENDPOINTS } from '../constants/api';

export async function initiateEsewa(tripId) {
  const response = await api.post(API_ENDPOINTS.PAYMENTS.ESEWA_INITIATE, { tripId });
  return unwrapResponse(response);
}

export async function verifyEsewa(data) {
  const response = await api.post(API_ENDPOINTS.PAYMENTS.ESEWA_VERIFY, data);
  return unwrapResponse(response);
}

export async function initiateKhalti(tripId) {
  const response = await api.post(API_ENDPOINTS.PAYMENTS.KHALTI_INITIATE, { tripId });
  return unwrapResponse(response);
}

export async function verifyKhalti(pidx) {
  const response = await api.post(API_ENDPOINTS.PAYMENTS.KHALTI_VERIFY, { pidx });
  return unwrapResponse(response);
}

export async function confirmCash(tripId) {
  const response = await api.post(API_ENDPOINTS.PAYMENTS.CASH_CONFIRM, { tripId });
  return unwrapResponse(response);
}

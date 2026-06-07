import api, { unwrapResponse } from './api';
import { API_ENDPOINTS } from '../constants/api';

export async function updateDriverStatus(isOnline) {
  const response = await api.patch(API_ENDPOINTS.DRIVERS.STATUS, { isOnline });
  return unwrapResponse(response);
}

export async function updateDriverLocation(lat, lng, heading = 0) {
  const response = await api.patch(API_ENDPOINTS.DRIVERS.LOCATION, {
    lat,
    lng,
    heading,
  });
  return unwrapResponse(response);
}

export async function acceptRide(tripId) {
  const response = await api.patch(API_ENDPOINTS.RIDES.ACCEPT(tripId));
  const data = unwrapResponse(response);
  return {
    trip: data.trip,
    passengerDetails: data.passengerDetails,
  };
}

export async function declineRide(tripId) {
  const response = await api.patch(API_ENDPOINTS.RIDES.DECLINE(tripId));
  return unwrapResponse(response);
}

export async function verifyBoardingOtp(tripId, otp) {
  const response = await api.post(API_ENDPOINTS.RIDES.VERIFY_OTP(tripId), { otp });
  const data = unwrapResponse(response);
  return { trip: data.trip, success: data.success };
}

export async function updateTripStatus(tripId, status) {
  const response = await api.patch(API_ENDPOINTS.RIDES.STATUS(tripId), { status });
  const data = unwrapResponse(response);
  return { trip: data.trip };
}

export async function getTripStatus(tripId) {
  const response = await api.get(API_ENDPOINTS.RIDES.STATUS(tripId));
  return unwrapResponse(response);
}

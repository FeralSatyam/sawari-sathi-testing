import api, { unwrapResponse } from './api';
import { API_ENDPOINTS } from '../constants/api';

export async function requestRide({ pickup, destination, rideType, paymentMethod }) {
  const response = await api.post(API_ENDPOINTS.RIDES.REQUEST, {
    pickup,
    destination,
    rideType,
    paymentMethod,
  });
  return unwrapResponse(response);
}

export async function cancelRide(rideId, reason) {
  const response = await api.patch(API_ENDPOINTS.RIDES.CANCEL(rideId), { reason });
  return unwrapResponse(response);
}

export async function getFareEstimate({ origin, destination, rideType }) {
  const response = await api.get(API_ENDPOINTS.RIDES.FARE_ESTIMATE, {
    params: {
      origin_lat: origin.lat,
      origin_lng: origin.lng,
      dest_lat: destination.lat,
      dest_lng: destination.lng,
      rideType,
    },
  });
  return unwrapResponse(response);
}

export async function getRideHistory(page = 1, limit = 10) {
  const response = await api.get(API_ENDPOINTS.RIDES.HISTORY, {
    params: { page, limit },
  });
  const data = response.data?.data ?? {};
  const pagination = response.data?.pagination ?? {
    page,
    totalPages: 1,
    total: 0,
  };
  return {
    trips: data.trips ?? [],
    pagination,
  };
}

export async function getNearbyDrivers(lat, lng) {
  const response = await api.get(API_ENDPOINTS.RIDES.NEARBY_DRIVERS, {
    params: { lat, lng },
  });
  return unwrapResponse(response);
}

export async function getTripStatus(tripId) {
  const response = await api.get(API_ENDPOINTS.RIDES.STATUS(tripId));
  return unwrapResponse(response);
}

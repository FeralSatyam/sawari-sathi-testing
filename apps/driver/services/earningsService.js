import api, { unwrapResponse } from './api';
import { API_ENDPOINTS } from '../constants/api';

export async function getEarnings(period = 'today') {
  const response = await api.get(API_ENDPOINTS.DRIVERS.EARNINGS, {
    params: { period },
  });
  return unwrapResponse(response);
}

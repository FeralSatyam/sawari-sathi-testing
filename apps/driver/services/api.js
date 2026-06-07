import axios from 'axios';
import { API_URL } from '../constants/config';

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

function getStore() {
  return require('../store').store;
}

api.interceptors.request.use(
  (config) => {
    const token = getStore().getState().auth.token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      return Promise.reject(
        new Error('Network error. Please check your connection and try again.')
      );
    }

    const { status, data } = error.response;

    if (status === 401) {
      const { logout } = require('../store/authSlice');
      const { resetToAuth } = require('../navigation/navigationRef');
      getStore().dispatch(logout());
      resetToAuth();
      return Promise.reject(new Error('Session expired. Please log in again.'));
    }

    if (status >= 500) {
      return Promise.reject(new Error('Server error. Please try again later.'));
    }

    const message = data?.message || 'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

export function unwrapResponse(response) {
  return response.data?.data ?? response.data;
}

export default api;

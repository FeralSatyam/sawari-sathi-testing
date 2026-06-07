const axios = require('axios');
const env = require('../config/env');
const { haversineDistanceKm, estimateDurationMinutes } = require('../utils/geoUtils');
const logger = require('../utils/logger');

const GOOGLE_BASE = 'https://maps.googleapis.com/maps/api';

async function getDistanceAndDuration(originLat, originLng, destLat, destLng) {
  if (!env.GOOGLE_MAPS_API_KEY) {
    const distanceKm = haversineDistanceKm(originLat, originLng, destLat, destLng);
    const durationMinutes = estimateDurationMinutes(distanceKm);
    logger.warn('[DEV] Google Maps API key not set. Using haversine distance estimate.');
    return { distanceKm: Math.round(distanceKm * 100) / 100, durationMinutes };
  }

  try {
    const response = await axios.get(`${GOOGLE_BASE}/distancematrix/json`, {
      params: {
        origins: `${originLat},${originLng}`,
        destinations: `${destLat},${destLng}`,
        key: env.GOOGLE_MAPS_API_KEY,
        mode: 'driving',
      },
      timeout: 10000,
    });

    const element = response.data?.rows?.[0]?.elements?.[0];
    if (!element || element.status !== 'OK') {
      throw new Error('Distance Matrix returned no results');
    }

    return {
      distanceKm: element.distance.value / 1000,
      durationMinutes: Math.ceil(element.duration.value / 60),
    };
  } catch (err) {
    logger.warn(`Google Distance Matrix failed: ${err.message}. Using fallback.`);
    const distanceKm = haversineDistanceKm(originLat, originLng, destLat, destLng);
    return { distanceKm: Math.round(distanceKm * 100) / 100, durationMinutes: estimateDurationMinutes(distanceKm) };
  }
}

async function getRoutePolyline(originLat, originLng, destLat, destLng) {
  if (!env.GOOGLE_MAPS_API_KEY) {
    return null;
  }

  try {
    const response = await axios.get(`${GOOGLE_BASE}/directions/json`, {
      params: {
        origin: `${originLat},${originLng}`,
        destination: `${destLat},${destLng}`,
        key: env.GOOGLE_MAPS_API_KEY,
        mode: 'driving',
      },
      timeout: 10000,
    });

    return response.data?.routes?.[0]?.overview_polyline?.points || null;
  } catch (err) {
    logger.warn(`Google Directions failed: ${err.message}`);
    return null;
  }
}

async function reverseGeocode(lat, lng) {
  if (!env.GOOGLE_MAPS_API_KEY) {
    return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  }

  try {
    const response = await axios.get(`${GOOGLE_BASE}/geocode/json`, {
      params: { latlng: `${lat},${lng}`, key: env.GOOGLE_MAPS_API_KEY },
      timeout: 10000,
    });
    return response.data?.results?.[0]?.formatted_address || `${lat}, ${lng}`;
  } catch (err) {
    logger.warn(`Geocoding failed: ${err.message}`);
    return `${lat}, ${lng}`;
  }
}

module.exports = { getDistanceAndDuration, getRoutePolyline, reverseGeocode };

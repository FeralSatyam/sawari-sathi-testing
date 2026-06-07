import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import * as Location from 'expo-location';
import { setCurrentLocation, setTracking } from '../store/locationSlice';
import { LOCATION_UPDATE_INTERVAL_MS } from '../constants/config';

export function useLocation(options = {}) {
  const { watch = true, interval = LOCATION_UPDATE_INTERVAL_MS } = options;
  const dispatch = useDispatch();
  const { currentLocation, isTracking } = useSelector((state) => state.location);
  const intervalRef = useRef(null);

  useEffect(() => {
    let mounted = true;

    async function initLocation() {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted' || !mounted) return;

      dispatch(setTracking(true));

      const updatePosition = async () => {
        try {
          const position = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          if (!mounted) return;
          dispatch(
            setCurrentLocation({
              lat: position.coords.latitude,
              lng: position.coords.longitude,
              heading: position.coords.heading ?? 0,
              accuracy: position.coords.accuracy,
            })
          );
        } catch {
          // Location unavailable — skip update
        }
      };

      await updatePosition();

      if (watch) {
        intervalRef.current = setInterval(updatePosition, interval);
      }
    }

    initLocation();

    return () => {
      mounted = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      dispatch(setTracking(false));
    };
  }, [dispatch, watch, interval]);

  return { currentLocation, isTracking };
}

export async function reverseGeocode(lat, lng, apiKey) {
  if (!apiKey) {
    return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  }
  try {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`
    );
    const data = await response.json();
    return data.results?.[0]?.formatted_address ?? `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  } catch {
    return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  }
}

export async function searchPlaces(query, apiKey, location) {
  if (!apiKey || !query) return [];
  try {
    const locationBias = location
      ? `&location=${location.lat},${location.lng}&radius=10000`
      : '';
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(query)}&key=${apiKey}${locationBias}`
    );
    const data = await response.json();
    return data.predictions ?? [];
  } catch {
    return [];
  }
}

export async function getPlaceDetails(placeId, apiKey) {
  if (!apiKey || !placeId) return null;
  try {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=geometry,formatted_address,name&key=${apiKey}`
    );
    const data = await response.json();
    const result = data.result;
    if (!result?.geometry?.location) return null;
    return {
      lat: result.geometry.location.lat,
      lng: result.geometry.location.lng,
      address: result.formatted_address ?? result.name,
    };
  } catch {
    return null;
  }
}

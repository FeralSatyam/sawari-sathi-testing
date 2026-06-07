import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import * as Location from 'expo-location';
import { setLocation, updateDriverLocation } from '../store/onlineSlice';
import * as socketService from '../services/socketService';
import { LOCATION_UPDATE_INTERVAL_MS } from '../constants/config';

export function useLocation(options = {}) {
  const { watch = true, interval = LOCATION_UPDATE_INTERVAL_MS, emitWhenOnline = true } = options;
  const dispatch = useDispatch();
  const { isOnline, currentLocation } = useSelector((state) => state.online);
  const intervalRef = useRef(null);

  useEffect(() => {
    let mounted = true;

    async function initLocation() {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted' || !mounted) return;

      const updatePosition = async () => {
        try {
          const position = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          if (!mounted) return;

          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            heading: position.coords.heading ?? 0,
            accuracy: position.coords.accuracy,
          };

          dispatch(setLocation(location));

          if (emitWhenOnline && isOnline) {
            socketService.emitLocationUpdate(location.lat, location.lng, location.heading);
            dispatch(updateDriverLocation(location));
          }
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
    };
  }, [dispatch, watch, interval, isOnline, emitWhenOnline]);

  return { currentLocation, isOnline };
}

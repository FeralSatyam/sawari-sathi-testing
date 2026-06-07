import React, { useRef, useEffect } from 'react';
import { StyleSheet, View, Platform } from 'react-native';
import Constants from 'expo-constants';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { BitmojiMarker } from '@sawari-sathi/shared-ui';
import { THEME, GOOGLE_MAPS_KEY } from '../constants/config';

const isExpoGo = Constants.appOwnership === 'expo';
const mapProvider =
  Platform.OS === 'android' && GOOGLE_MAPS_KEY && !isExpoGo
    ? PROVIDER_GOOGLE
    : undefined;

const KATHMANDU_REGION = {
  latitude: 27.7172,
  longitude: 85.324,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

/**
 * @param {Object} props
 * @param {import('@sawari-sathi/shared-types').Location} [props.userLocation]
 * @param {string} [props.userName]
 * @param {Array} [props.drivers]
 * @param {import('@sawari-sathi/shared-types').Location} [props.driverLocation]
 * @param {string} [props.driverName]
 * @param {number} [props.driverRating]
 * @param {import('@sawari-sathi/shared-types').Location} [props.pickup]
 * @param {import('@sawari-sathi/shared-types').Location} [props.destination]
 * @param {Array<{latitude: number, longitude: number}>} [props.routeCoords]
 * @param {boolean} [props.showUser]
 * @param {boolean} [props.showDriver]
 * @param {object} [props.style]
 */
export function MapViewComponent({
  userLocation,
  userName = 'You',
  drivers = [],
  driverLocation,
  driverName,
  driverRating,
  pickup,
  destination,
  routeCoords = [],
  showUser = true,
  showDriver = false,
  style,
}) {
  const mapRef = useRef(null);

  useEffect(() => {
    const coords = [];
    if (userLocation) {
      coords.push({ latitude: userLocation.lat, longitude: userLocation.lng });
    }
    if (driverLocation) {
      coords.push({ latitude: driverLocation.lat, longitude: driverLocation.lng });
    }
    if (pickup) {
      coords.push({ latitude: pickup.lat, longitude: pickup.lng });
    }
    if (destination) {
      coords.push({ latitude: destination.lat, longitude: destination.lng });
    }

    if (coords.length > 1 && mapRef.current) {
      mapRef.current.fitToCoordinates(coords, {
        edgePadding: { top: 80, right: 40, bottom: 200, left: 40 },
        animated: true,
      });
    } else if (coords.length === 1 && mapRef.current) {
      mapRef.current.animateToRegion({
        ...coords[0],
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      });
    }
  }, [userLocation, driverLocation, pickup, destination]);

  const initialRegion = userLocation
    ? {
        latitude: userLocation.lat,
        longitude: userLocation.lng,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      }
    : KATHMANDU_REGION;

  return (
    <View style={[styles.container, style]}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={mapProvider}
        initialRegion={initialRegion}
        showsUserLocation={false}
        showsMyLocationButton={false}
      >
        {showUser && userLocation && (
          <Marker
            coordinate={{ latitude: userLocation.lat, longitude: userLocation.lng }}
            anchor={{ x: 0.5, y: 1 }}
          >
            <BitmojiMarker type="passenger" name={userName} emoji="🧑" />
          </Marker>
        )}

        {drivers.map((driver) => (
          <Marker
            key={driver.driverId}
            coordinate={{ latitude: driver.lat, longitude: driver.lng }}
            anchor={{ x: 0.5, y: 1 }}
          >
            <BitmojiMarker
              type="driver"
              name={driver.name || 'Driver'}
              rating={driver.rating}
              emoji="🏍️"
            />
          </Marker>
        ))}

        {showDriver && driverLocation && (
          <Marker
            coordinate={{ latitude: driverLocation.lat, longitude: driverLocation.lng }}
            anchor={{ x: 0.5, y: 1 }}
          >
            <BitmojiMarker
              type="driver"
              name={driverName || 'Driver'}
              rating={driverRating}
              emoji="🏍️"
            />
          </Marker>
        )}

        {pickup && (
          <Marker
            coordinate={{ latitude: pickup.lat, longitude: pickup.lng }}
            anchor={{ x: 0.5, y: 1 }}
            pinColor={THEME.COLORS.primary}
          />
        )}

        {destination && (
          <Marker
            coordinate={{ latitude: destination.lat, longitude: destination.lng }}
            anchor={{ x: 0.5, y: 1 }}
            pinColor={THEME.COLORS.secondary}
          />
        )}

        {routeCoords.length > 0 && (
          <Polyline
            coordinates={routeCoords}
            strokeColor={THEME.COLORS.primary}
            strokeWidth={4}
          />
        )}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
});

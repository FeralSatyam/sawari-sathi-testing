import React, { useRef, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { BitmojiMarker } from '@sawari-sathi/shared-ui';
import { THEME } from '../constants/config';

const KATHMANDU_REGION = {
  latitude: 27.7172,
  longitude: 85.324,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

export function MapViewComponent({
  driverLocation,
  driverName = 'You',
  passengerLocation,
  passengerName,
  pickup,
  destination,
  routeCoords = [],
  showDriver = true,
  showPassenger = false,
  style,
}) {
  const mapRef = useRef(null);

  useEffect(() => {
    const coords = [];
    if (driverLocation) {
      coords.push({ latitude: driverLocation.lat, longitude: driverLocation.lng });
    }
    if (passengerLocation) {
      coords.push({ latitude: passengerLocation.lat, longitude: passengerLocation.lng });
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
  }, [driverLocation, passengerLocation, pickup, destination]);

  const initialRegion = driverLocation
    ? {
        latitude: driverLocation.lat,
        longitude: driverLocation.lng,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      }
    : KATHMANDU_REGION;

  return (
    <View style={[styles.container, style]}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={initialRegion}
        showsUserLocation={false}
        showsMyLocationButton={false}
      >
        {showDriver && driverLocation && (
          <Marker
            coordinate={{ latitude: driverLocation.lat, longitude: driverLocation.lng }}
            anchor={{ x: 0.5, y: 1 }}
          >
            <BitmojiMarker type="driver" name={driverName} emoji="🏍️" />
          </Marker>
        )}

        {showPassenger && passengerLocation && (
          <Marker
            coordinate={{ latitude: passengerLocation.lat, longitude: passengerLocation.lng }}
            anchor={{ x: 0.5, y: 1 }}
          >
            <BitmojiMarker type="passenger" name={passengerName || 'Passenger'} emoji="🧑" />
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
            strokeColor={THEME.COLORS.secondary}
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

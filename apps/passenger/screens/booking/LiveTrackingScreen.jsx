import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { useSelector } from 'react-redux';
import { MapViewComponent } from '../../components/MapViewComponent';
import { DriverCard } from '../../components/DriverCard';
import { SosButton } from '../../components/SosButton';
import { useLocation } from '../../hooks/useLocation';
import { useSocket } from '../../hooks/useSocket';
import { ROUTES } from '../../constants/routes';
import { THEME } from '../../constants/config';

export default function LiveTrackingScreen({ navigation }) {
  const { matchedDriver, pickup, destination, rideStatus } = useSelector(
    (state) => state.ride
  );
  const { currentLocation, driverLocation } = useSelector((state) => state.location);
  const { startTrackingDriver } = useSocket();
  useLocation();

  useEffect(() => {
    if (matchedDriver?.driverId) {
      startTrackingDriver(matchedDriver.driverId);
    }
  }, [matchedDriver, startTrackingDriver]);

  useEffect(() => {
    if (rideStatus === 'driver_arriving') {
      navigation.replace(ROUTES.DRIVER_ARRIVING);
    } else if (rideStatus === 'in_progress' || rideStatus === 'otp_verified') {
      navigation.replace(ROUTES.ACTIVE_RIDE);
    } else if (rideStatus === 'completed') {
      navigation.getParent()?.navigate(ROUTES.PAYMENT_SELECT);
    }
  }, [rideStatus, navigation]);

  const routeCoords = [];
  if (driverLocation) {
    routeCoords.push({ latitude: driverLocation.lat, longitude: driverLocation.lng });
  }
  if (pickup) {
    routeCoords.push({ latitude: pickup.lat, longitude: pickup.lng });
  }
  if (destination) {
    routeCoords.push({ latitude: destination.lat, longitude: destination.lng });
  }

  return (
    <View style={styles.container}>
      <MapViewComponent
        userLocation={currentLocation}
        driverLocation={driverLocation}
        driverName={matchedDriver?.name}
        driverRating={matchedDriver?.rating}
        pickup={pickup}
        destination={destination}
        routeCoords={routeCoords}
        showUser
        showDriver
      />
      <SosButton style={styles.sosBtn} />
      <View style={styles.card}>
        <DriverCard driver={matchedDriver} eta="Live ETA" showCall />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  sosBtn: {
    position: 'absolute',
    top: 60,
    right: THEME.SPACING.md,
  },
  card: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: THEME.SPACING.md,
    backgroundColor: THEME.COLORS.background,
    borderTopLeftRadius: THEME.BORDER_RADIUS.xl,
    borderTopRightRadius: THEME.BORDER_RADIUS.xl,
  },
});

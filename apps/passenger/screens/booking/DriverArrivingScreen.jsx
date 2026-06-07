import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSelector } from 'react-redux';
import { MapViewComponent } from '../../components/MapViewComponent';
import { DriverCard } from '../../components/DriverCard';
import { SosButton } from '../../components/SosButton';
import { useLocation } from '../../hooks/useLocation';
import { useSocket } from '../../hooks/useSocket';
import { ROUTES } from '../../constants/routes';
import { THEME } from '../../constants/config';

export default function DriverArrivingScreen({ navigation }) {
  const { matchedDriver, pickup, destination, rideStatus } = useSelector(
    (state) => state.ride
  );
  const { currentLocation, driverLocation } = useSelector((state) => state.location);
  useLocation();
  useSocket();

  useEffect(() => {
    if (rideStatus === 'in_progress' || rideStatus === 'otp_verified') {
      navigation.replace(ROUTES.ACTIVE_RIDE);
    }
  }, [rideStatus, navigation]);

  return (
    <View style={styles.container}>
      <MapViewComponent
        userLocation={currentLocation}
        driverLocation={driverLocation}
        driverName={matchedDriver?.name}
        driverRating={matchedDriver?.rating}
        pickup={pickup}
        destination={destination}
        showUser
        showDriver
      />
      <SosButton style={styles.sosBtn} />
      <View style={styles.banner}>
        <Text style={styles.bannerText}>🚗 Driver is arriving</Text>
        <Text style={styles.subText}>Head to your pickup point</Text>
      </View>
      <View style={styles.card}>
        <DriverCard driver={matchedDriver} eta="Arriving soon" showCall />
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
  banner: {
    position: 'absolute',
    top: 60,
    left: THEME.SPACING.md,
    right: 80,
    backgroundColor: THEME.COLORS.secondary,
    borderRadius: THEME.BORDER_RADIUS.md,
    padding: THEME.SPACING.md,
  },
  bannerText: {
    fontSize: THEME.FONTS.sizes.lg,
    fontWeight: '700',
    color: THEME.COLORS.white,
  },
  subText: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.white,
    marginTop: THEME.SPACING.xs,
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

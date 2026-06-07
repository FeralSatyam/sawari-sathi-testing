import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { LoadingOverlay } from '@sawari-sathi/shared-ui';
import { BitmojiMarker } from '@sawari-sathi/shared-ui';
import { DriverCard } from '../../components/DriverCard';
import { useSocket } from '../../hooks/useSocket';
import { cancelRide } from '../../store/rideSlice';
import { ROUTES } from '../../constants/routes';
import { THEME } from '../../constants/config';

export default function DriverMatchedScreen({ navigation }) {
  const dispatch = useDispatch();
  const { matchedDriver, currentRide, rideStatus, isLoading } = useSelector(
    (state) => state.ride
  );
  const { driverLocation } = useSelector((state) => state.location);
  const { startTrackingDriver } = useSocket();

  useEffect(() => {
    if (matchedDriver?.driverId) {
      startTrackingDriver(matchedDriver.driverId);
    }
  }, [matchedDriver, startTrackingDriver]);

  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace(ROUTES.LIVE_TRACKING);
    }, 3000);
    return () => clearTimeout(timer);
  }, [navigation]);

  useEffect(() => {
    if (rideStatus === 'driver_arriving') {
      navigation.replace(ROUTES.DRIVER_ARRIVING);
    } else if (rideStatus === 'in_progress' || rideStatus === 'otp_verified') {
      navigation.replace(ROUTES.ACTIVE_RIDE);
    }
  }, [rideStatus, navigation]);

  const handleCancel = () => {
    Alert.alert('Cancel ride?', 'Are you sure you want to cancel this ride?', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Yes, cancel',
        style: 'destructive',
        onPress: async () => {
          if (currentRide?._id) {
            await dispatch(cancelRide({ rideId: currentRide._id }));
          }
          navigation.getParent()?.navigate(ROUTES.HOME);
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <LoadingOverlay visible={isLoading} />
      <View style={styles.avatarSection}>
        <BitmojiMarker
          type="driver"
          name={matchedDriver?.name || 'Driver'}
          rating={matchedDriver?.rating}
          emoji="🏍️"
        />
        <Text style={styles.matchedText}>Driver matched!</Text>
      </View>

      <DriverCard
        driver={matchedDriver}
        eta={driverLocation ? 'Updating...' : '—'}
        onCancel={handleCancel}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: THEME.SPACING.lg,
    backgroundColor: THEME.COLORS.background,
    justifyContent: 'center',
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: THEME.SPACING.xl,
  },
  matchedText: {
    fontSize: THEME.FONTS.sizes.xxl,
    fontWeight: '700',
    color: THEME.COLORS.secondary,
    marginTop: THEME.SPACING.lg,
  },
});

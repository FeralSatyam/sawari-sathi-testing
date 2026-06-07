import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Share } from 'react-native';
import { useSelector } from 'react-redux';
import { Button } from '@sawari-sathi/shared-ui';
import { MapViewComponent } from '../../components/MapViewComponent';
import { SosButton } from '../../components/SosButton';
import { useLocation } from '../../hooks/useLocation';
import { useSocket } from '../../hooks/useSocket';
import { ROUTES } from '../../constants/routes';
import { THEME } from '../../constants/config';

export default function ActiveRideScreen({ navigation }) {
  const { currentRide, matchedDriver, pickup, destination, rideStatus } =
    useSelector((state) => state.ride);
  const { currentLocation, driverLocation } = useSelector((state) => state.location);
  useLocation();
  useSocket();

  const otp = currentRide?.boardingOtp || '------';

  useEffect(() => {
    if (rideStatus === 'completed') {
      navigation.getParent()?.navigate(ROUTES.PAYMENT_SELECT);
    }
  }, [rideStatus, navigation]);

  const handleShare = async () => {
    try {
      await Share.share({
        message: `I'm on a Sawari Sathi ride. Trip ID: ${currentRide?._id || 'N/A'}. Track me live!`,
      });
    } catch {
      // User cancelled share
    }
  };

  return (
    <View style={styles.container}>
      <MapViewComponent
        userLocation={currentLocation}
        driverLocation={driverLocation}
        driverName={matchedDriver?.name}
        pickup={pickup}
        destination={destination}
        showUser
        showDriver
      />

      <SosButton style={styles.sosBtn} />

      <View style={styles.otpCard}>
        <Text style={styles.otpLabel}>Share this OTP with your driver</Text>
        <Text style={styles.otp}>{otp}</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: '60%' }]} />
        </View>
        <Button title="Share Trip" variant="secondary" onPress={handleShare} />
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
  otpCard: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: THEME.COLORS.surface,
    borderTopLeftRadius: THEME.BORDER_RADIUS.xl,
    borderTopRightRadius: THEME.BORDER_RADIUS.xl,
    padding: THEME.SPACING.lg,
    alignItems: 'center',
  },
  otpLabel: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.textSecondary,
    marginBottom: THEME.SPACING.sm,
  },
  otp: {
    fontSize: 48,
    fontWeight: '800',
    color: THEME.COLORS.primary,
    letterSpacing: 12,
    marginBottom: THEME.SPACING.md,
  },
  progressBar: {
    width: '100%',
    height: 6,
    backgroundColor: THEME.COLORS.border,
    borderRadius: THEME.BORDER_RADIUS.full,
    marginBottom: THEME.SPACING.md,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: THEME.COLORS.secondary,
    borderRadius: THEME.BORDER_RADIUS.full,
  },
});

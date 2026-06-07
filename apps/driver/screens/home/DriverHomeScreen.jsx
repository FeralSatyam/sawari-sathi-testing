import React from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { LoadingOverlay } from '@sawari-sathi/shared-ui';
import { MapViewComponent } from '../../components/MapViewComponent';
import { IncomingRidePopup } from '../../components/IncomingRidePopup';
import { SosButton } from '../../components/SosButton';
import { useLocation } from '../../hooks/useLocation';
import { useSocket } from '../../hooks/useSocket';
import { useAuth } from '../../hooks/useAuth';
import { toggleOnlineStatus } from '../../store/onlineSlice';
import { ROUTES } from '../../constants/routes';
import { THEME } from '../../constants/config';

export default function DriverHomeScreen() {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const { user, logout } = useAuth();
  const { isOnline, isLoading, currentLocation } = useSelector((state) => state.online);
  const { currentTrip, tripStatus } = useSelector((state) => state.trip);

  useSocket();
  useLocation({ watch: true, emitWhenOnline: isOnline });

  const handleToggleOnline = async (value) => {
    await dispatch(toggleOnlineStatus(value));
  };

  const handleRideAccepted = () => {
    navigation.navigate(ROUTES.TRIP_STACK, {
      screen: ROUTES.NAVIGATE_TO_PICKUP,
    });
  };

  const statusLabel = isOnline
    ? tripStatus === 'idle'
      ? 'Online — waiting for rides'
      : `On trip — ${tripStatus}`
    : 'Offline';

  return (
    <View style={styles.container}>
      <LoadingOverlay visible={isLoading} />
      <MapViewComponent
        driverLocation={currentLocation}
        driverName={user?.name || 'Driver'}
        showDriver
        style={styles.map}
      />

      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {user?.name || 'Driver'}</Text>
          <Text style={styles.status}>{statusLabel}</Text>
        </View>
        <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.onlineCard}>
        <Text style={styles.onlineLabel}>{isOnline ? 'You are online' : 'Go online to receive rides'}</Text>
        <Switch
          value={isOnline}
          onValueChange={handleToggleOnline}
          trackColor={{ false: THEME.COLORS.border, true: THEME.COLORS.secondary }}
          thumbColor={THEME.COLORS.white}
        />
      </View>

      {currentTrip && tripStatus !== 'idle' && (
        <TouchableOpacity
          style={styles.activeTripBanner}
          onPress={() => {
            const screen =
              tripStatus === 'matched' || tripStatus === 'driver_arriving'
                ? ROUTES.NAVIGATE_TO_PICKUP
                : tripStatus === 'otp_verified'
                  ? ROUTES.OTP_VERIFY_DRIVER
                  : ROUTES.ACTIVE_TRIP;
            navigation.navigate(ROUTES.TRIP_STACK, { screen });
          }}
        >
          <Text style={styles.activeTripText}>Return to active trip →</Text>
        </TouchableOpacity>
      )}

      <IncomingRidePopup onAccepted={handleRideAccepted} />

      <SosButton style={styles.sosBtn} tripId={currentTrip?._id} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.COLORS.background,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  header: {
    position: 'absolute',
    top: 56,
    left: THEME.SPACING.md,
    right: THEME.SPACING.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    backgroundColor: THEME.COLORS.surface,
    padding: THEME.SPACING.md,
    borderRadius: THEME.BORDER_RADIUS.lg,
    shadowColor: THEME.COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  greeting: {
    fontSize: THEME.FONTS.sizes.lg,
    fontWeight: '700',
    color: THEME.COLORS.text,
  },
  status: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.textSecondary,
    marginTop: THEME.SPACING.xs,
  },
  logoutBtn: {
    padding: THEME.SPACING.xs,
  },
  logoutText: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.error,
    fontWeight: '600',
  },
  onlineCard: {
    position: 'absolute',
    bottom: 120,
    left: THEME.SPACING.md,
    right: THEME.SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: THEME.COLORS.surface,
    padding: THEME.SPACING.md,
    borderRadius: THEME.BORDER_RADIUS.lg,
    shadowColor: THEME.COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  onlineLabel: {
    fontSize: THEME.FONTS.sizes.md,
    fontWeight: '600',
    color: THEME.COLORS.text,
    flex: 1,
    marginRight: THEME.SPACING.md,
  },
  activeTripBanner: {
    position: 'absolute',
    bottom: 200,
    left: THEME.SPACING.md,
    right: THEME.SPACING.md,
    backgroundColor: THEME.COLORS.secondary,
    padding: THEME.SPACING.md,
    borderRadius: THEME.BORDER_RADIUS.md,
    alignItems: 'center',
  },
  activeTripText: {
    color: THEME.COLORS.white,
    fontWeight: '700',
    fontSize: THEME.FONTS.sizes.md,
  },
  sosBtn: {
    position: 'absolute',
    top: 140,
    right: THEME.SPACING.md,
  },
});

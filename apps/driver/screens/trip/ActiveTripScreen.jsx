import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { Button, LoadingOverlay } from '@sawari-sathi/shared-ui';
import { formatCurrency } from '@sawari-sathi/shared-utils';
import { MapViewComponent } from '../../components/MapViewComponent';
import { SosButton } from '../../components/SosButton';
import { useLocation } from '../../hooks/useLocation';
import { updateTripStatus, clearTrip } from '../../store/tripSlice';
import { ROUTES } from '../../constants/routes';
import { THEME } from '../../constants/config';

export default function ActiveTripScreen() {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const { currentTrip, passenger, isLoading } = useSelector((state) => state.trip);
  const { currentLocation } = useSelector((state) => state.online);
  const { user } = useSelector((state) => state.auth);

  useLocation({ watch: true, emitWhenOnline: true });

  const handleComplete = async () => {
    const result = await dispatch(
      updateTripStatus({ tripId: currentTrip._id, status: 'completed' })
    );
    if (!result.error) {
      dispatch(clearTrip());
      navigation.navigate(ROUTES.DRIVER_HOME);
    }
  };

  return (
    <View style={styles.container}>
      <LoadingOverlay visible={isLoading} />
      <MapViewComponent
        driverLocation={currentLocation}
        driverName={user?.name || 'Driver'}
        pickup={currentTrip?.pickup}
        destination={currentTrip?.destination}
        showDriver
        style={styles.map}
      />

      <View style={styles.panel}>
        <Text style={styles.title}>Trip in progress</Text>
        <Text style={styles.destination} numberOfLines={2}>
          To: {currentTrip?.destination?.address || 'Destination'}
        </Text>
        {passenger?.name && (
          <Text style={styles.passenger}>Passenger: {passenger.name}</Text>
        )}
        {currentTrip?.finalFare != null && (
          <Text style={styles.fare}>Fare: {formatCurrency(currentTrip.finalFare)}</Text>
        )}
        <Button title="Complete Trip" onPress={handleComplete} loading={isLoading} />
      </View>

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
    flex: 1,
  },
  panel: {
    backgroundColor: THEME.COLORS.surface,
    padding: THEME.SPACING.lg,
    borderTopLeftRadius: THEME.BORDER_RADIUS.xl,
    borderTopRightRadius: THEME.BORDER_RADIUS.xl,
    shadowColor: THEME.COLORS.black,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  title: {
    fontSize: THEME.FONTS.sizes.xl,
    fontWeight: '700',
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.xs,
  },
  destination: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.textSecondary,
    marginBottom: THEME.SPACING.sm,
  },
  passenger: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.xs,
  },
  fare: {
    fontSize: THEME.FONTS.sizes.lg,
    fontWeight: '700',
    color: THEME.COLORS.secondary,
    marginBottom: THEME.SPACING.lg,
  },
  sosBtn: {
    position: 'absolute',
    top: 56,
    right: THEME.SPACING.md,
  },
});

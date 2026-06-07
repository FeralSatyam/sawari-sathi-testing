import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Button, LoadingOverlay } from '@sawari-sathi/shared-ui';
import { MapViewComponent } from '../../components/MapViewComponent';
import { FareCard } from '../../components/FareCard';
import { fetchFareEstimate, setRideType } from '../../store/rideSlice';
import { ROUTES } from '../../constants/routes';
import { THEME } from '../../constants/config';

const RIDE_TYPES = [
  { key: 'bike', label: 'Bike', emoji: '🏍️' },
  { key: 'scooty', label: 'Scooty', emoji: '🛵' },
  { key: 'electric', label: 'Electric', emoji: '⚡' },
];

export default function FareEstimateScreen({ navigation }) {
  const dispatch = useDispatch();
  const { pickup, destination, rideType, fareEstimate, isLoading } = useSelector(
    (state) => state.ride
  );

  useEffect(() => {
    if (pickup && destination) {
      dispatch(
        fetchFareEstimate({
          origin: pickup,
          destination,
          rideType,
        })
      );
    }
  }, [pickup, destination, rideType, dispatch]);

  const handleRideType = (type) => {
    dispatch(setRideType(type));
  };

  const handleRequest = () => {
    navigation.navigate(ROUTES.BOOKING_STACK, {
      screen: ROUTES.REQUEST_RIDE,
    });
  };

  const routeCoords =
    pickup && destination
      ? [
          { latitude: pickup.lat, longitude: pickup.lng },
          { latitude: destination.lat, longitude: destination.lng },
        ]
      : [];

  return (
    <View style={styles.container}>
      <LoadingOverlay visible={isLoading} />
      <View style={styles.mapSection}>
        <MapViewComponent
          pickup={pickup}
          destination={destination}
          routeCoords={routeCoords}
          showUser={false}
        />
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.sectionTitle}>Select ride type</Text>
        <View style={styles.rideRow}>
          {RIDE_TYPES.map((type) => (
            <TouchableOpacity
              key={type.key}
              style={[
                styles.rideCard,
                rideType === type.key && styles.rideCardActive,
              ]}
              onPress={() => handleRideType(type.key)}
            >
              <Text style={styles.rideEmoji}>{type.emoji}</Text>
              <Text
                style={[
                  styles.rideLabel,
                  rideType === type.key && styles.rideLabelActive,
                ]}
              >
                {type.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <FareCard fareEstimate={fareEstimate} rideType={rideType} />

        <Button
          title="Request Ride"
          onPress={handleRequest}
          loading={isLoading}
          style={styles.requestBtn}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.COLORS.background,
  },
  mapSection: {
    height: 220,
  },
  content: {
    flex: 1,
    padding: THEME.SPACING.md,
  },
  sectionTitle: {
    fontSize: THEME.FONTS.sizes.lg,
    fontWeight: '600',
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.sm,
  },
  rideRow: {
    flexDirection: 'row',
    gap: THEME.SPACING.sm,
    marginBottom: THEME.SPACING.md,
  },
  rideCard: {
    flex: 1,
    alignItems: 'center',
    padding: THEME.SPACING.md,
    borderRadius: THEME.BORDER_RADIUS.md,
    backgroundColor: THEME.COLORS.surface,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
  },
  rideCardActive: {
    borderColor: THEME.COLORS.primary,
    backgroundColor: THEME.COLORS.primary,
  },
  rideEmoji: {
    fontSize: 28,
    marginBottom: THEME.SPACING.xs,
  },
  rideLabel: {
    fontSize: THEME.FONTS.sizes.sm,
    fontWeight: '600',
    color: THEME.COLORS.text,
  },
  rideLabelActive: {
    color: THEME.COLORS.white,
  },
  requestBtn: {
    marginTop: THEME.SPACING.lg,
    marginBottom: THEME.SPACING.xl,
  },
});

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Button, LoadingOverlay } from '@sawari-sathi/shared-ui';
import { formatCurrency } from '@sawari-sathi/shared-utils';
import { FareCard } from '../../components/FareCard';
import { requestRide, setPaymentMethod } from '../../store/rideSlice';
import { ROUTES } from '../../constants/routes';
import { THEME } from '../../constants/config';

const PAYMENT_METHODS = [
  { key: 'esewa', label: 'eSewa' },
  { key: 'khalti', label: 'Khalti' },
  { key: 'cash', label: 'Cash' },
];

export default function RequestRideScreen({ navigation }) {
  const dispatch = useDispatch();
  const { pickup, destination, rideType, fareEstimate, paymentMethod, isLoading } =
    useSelector((state) => state.ride);

  const handleConfirm = async () => {
    const result = await dispatch(
      requestRide({
        pickup,
        destination,
        rideType,
        paymentMethod,
      })
    );
    if (!result.error) {
      navigation.navigate(ROUTES.FINDING_DRIVER);
    }
  };

  return (
    <View style={styles.container}>
      <LoadingOverlay visible={isLoading} />
      <Text style={styles.title}>Confirm your booking</Text>

      <View style={styles.locationCard}>
        <View style={styles.locationRow}>
          <Text style={styles.dot}>🟢</Text>
          <Text style={styles.locationText} numberOfLines={2}>
            {pickup?.address || 'Pickup'}
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.locationRow}>
          <Text style={styles.dot}>🔴</Text>
          <Text style={styles.locationText} numberOfLines={2}>
            {destination?.address || 'Destination'}
          </Text>
        </View>
      </View>

      <Text style={styles.label}>Ride type: {rideType}</Text>
      {fareEstimate && (
        <Text style={styles.fare}>
          Estimated fare: {formatCurrency(fareEstimate.fare)}
        </Text>
      )}

      <FareCard fareEstimate={fareEstimate} rideType={rideType} />

      <Text style={styles.sectionTitle}>Payment method</Text>
      <View style={styles.paymentRow}>
        {PAYMENT_METHODS.map((method) => (
          <TouchableOpacity
            key={method.key}
            style={[
              styles.paymentChip,
              paymentMethod === method.key && styles.paymentActive,
            ]}
            onPress={() => dispatch(setPaymentMethod(method.key))}
          >
            <Text
              style={[
                styles.paymentText,
                paymentMethod === method.key && styles.paymentTextActive,
              ]}
            >
              {method.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Button title="Confirm Booking" onPress={handleConfirm} loading={isLoading} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: THEME.SPACING.lg,
    backgroundColor: THEME.COLORS.background,
  },
  title: {
    fontSize: THEME.FONTS.sizes.xxl,
    fontWeight: '700',
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.lg,
  },
  locationCard: {
    backgroundColor: THEME.COLORS.surface,
    borderRadius: THEME.BORDER_RADIUS.lg,
    padding: THEME.SPACING.md,
    marginBottom: THEME.SPACING.md,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    marginRight: THEME.SPACING.sm,
  },
  locationText: {
    flex: 1,
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.text,
  },
  divider: {
    height: 1,
    backgroundColor: THEME.COLORS.border,
    marginVertical: THEME.SPACING.sm,
    marginLeft: THEME.SPACING.lg,
  },
  label: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.textSecondary,
    marginBottom: THEME.SPACING.xs,
  },
  fare: {
    fontSize: THEME.FONTS.sizes.lg,
    fontWeight: '600',
    color: THEME.COLORS.primary,
    marginBottom: THEME.SPACING.md,
  },
  sectionTitle: {
    fontSize: THEME.FONTS.sizes.lg,
    fontWeight: '600',
    color: THEME.COLORS.text,
    marginTop: THEME.SPACING.md,
    marginBottom: THEME.SPACING.sm,
  },
  paymentRow: {
    flexDirection: 'row',
    gap: THEME.SPACING.sm,
    marginBottom: THEME.SPACING.lg,
  },
  paymentChip: {
    flex: 1,
    paddingVertical: THEME.SPACING.sm,
    borderRadius: THEME.BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
    alignItems: 'center',
    backgroundColor: THEME.COLORS.surface,
  },
  paymentActive: {
    backgroundColor: THEME.COLORS.primary,
    borderColor: THEME.COLORS.primary,
  },
  paymentText: {
    fontSize: THEME.FONTS.sizes.sm,
    fontWeight: '600',
    color: THEME.COLORS.text,
  },
  paymentTextActive: {
    color: THEME.COLORS.white,
  },
});

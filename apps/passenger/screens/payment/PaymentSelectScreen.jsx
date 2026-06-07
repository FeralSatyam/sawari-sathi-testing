import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Button } from '@sawari-sathi/shared-ui';
import { formatCurrency, formatDistance, formatDuration } from '@sawari-sathi/shared-utils';
import { setPaymentMethod } from '../../store/rideSlice';
import { ROUTES } from '../../constants/routes';
import { THEME } from '../../constants/config';

const PAYMENT_OPTIONS = [
  { key: 'esewa', label: 'eSewa', icon: '💳' },
  { key: 'khalti', label: 'Khalti', icon: '📱' },
  { key: 'cash', label: 'Cash', icon: '💵' },
];

export default function PaymentSelectScreen({ navigation }) {
  const dispatch = useDispatch();
  const { currentRide, pickup, destination, fareEstimate, paymentMethod } =
    useSelector((state) => state.ride);

  const fare = currentRide?.finalFare ?? fareEstimate?.fare ?? 0;

  const handlePay = () => {
    if (paymentMethod === 'esewa') {
      navigation.navigate(ROUTES.ESEWA_PAYMENT);
    } else if (paymentMethod === 'khalti') {
      navigation.navigate(ROUTES.KHALTI_PAYMENT);
    } else {
      navigation.navigate(ROUTES.PAYMENT_SUCCESS, { method: 'cash' });
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Trip Summary</Text>

      <View style={styles.summaryCard}>
        <Text style={styles.route} numberOfLines={1}>
          {pickup?.address || 'Pickup'}
        </Text>
        <Text style={styles.arrow}>↓</Text>
        <Text style={styles.route} numberOfLines={1}>
          {destination?.address || 'Destination'}
        </Text>
        {fareEstimate && (
          <View style={styles.metaRow}>
            <Text style={styles.meta}>
              {formatDistance(fareEstimate.distanceKm)}
            </Text>
            <Text style={styles.meta}>
              {formatDuration(fareEstimate.durationMin)}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.breakdown}>
        <Text style={styles.sectionTitle}>Fare breakdown</Text>
        {fareEstimate?.breakdown ? (
          <>
            <View style={styles.row}>
              <Text style={styles.label}>Base fare</Text>
              <Text style={styles.value}>
                {formatCurrency(fareEstimate.breakdown.base)}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Distance</Text>
              <Text style={styles.value}>
                {formatCurrency(fareEstimate.breakdown.distance)}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Platform fee</Text>
              <Text style={styles.value}>
                {formatCurrency(fareEstimate.breakdown.platformFee)}
              </Text>
            </View>
          </>
        ) : null}
        <View style={[styles.row, styles.totalRow]}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{formatCurrency(fare)}</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Payment method</Text>
      {PAYMENT_OPTIONS.map((option) => (
        <TouchableOpacity
          key={option.key}
          style={[
            styles.option,
            paymentMethod === option.key && styles.optionActive,
          ]}
          onPress={() => dispatch(setPaymentMethod(option.key))}
        >
          <Text style={styles.optionIcon}>{option.icon}</Text>
          <Text
            style={[
              styles.optionLabel,
              paymentMethod === option.key && styles.optionLabelActive,
            ]}
          >
            {option.label}
          </Text>
        </TouchableOpacity>
      ))}

      <Button title="Pay Now" onPress={handlePay} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.COLORS.background,
  },
  content: {
    padding: THEME.SPACING.lg,
    paddingBottom: THEME.SPACING.xxl,
  },
  title: {
    fontSize: THEME.FONTS.sizes.xxl,
    fontWeight: '700',
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.lg,
  },
  summaryCard: {
    backgroundColor: THEME.COLORS.surface,
    borderRadius: THEME.BORDER_RADIUS.lg,
    padding: THEME.SPACING.md,
    marginBottom: THEME.SPACING.md,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
  },
  route: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.text,
  },
  arrow: {
    textAlign: 'center',
    color: THEME.COLORS.textSecondary,
    marginVertical: THEME.SPACING.xs,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: THEME.SPACING.md,
    paddingTop: THEME.SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: THEME.COLORS.border,
  },
  meta: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.textSecondary,
  },
  breakdown: {
    backgroundColor: THEME.COLORS.surface,
    borderRadius: THEME.BORDER_RADIUS.lg,
    padding: THEME.SPACING.md,
    marginBottom: THEME.SPACING.lg,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
  },
  sectionTitle: {
    fontSize: THEME.FONTS.sizes.lg,
    fontWeight: '600',
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: THEME.SPACING.xs,
  },
  label: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.textSecondary,
  },
  value: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.text,
  },
  totalRow: {
    marginTop: THEME.SPACING.sm,
    paddingTop: THEME.SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: THEME.COLORS.border,
  },
  totalLabel: {
    fontSize: THEME.FONTS.sizes.lg,
    fontWeight: '700',
    color: THEME.COLORS.text,
  },
  totalValue: {
    fontSize: THEME.FONTS.sizes.lg,
    fontWeight: '700',
    color: THEME.COLORS.primary,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.COLORS.surface,
    borderRadius: THEME.BORDER_RADIUS.md,
    padding: THEME.SPACING.md,
    marginBottom: THEME.SPACING.sm,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
  },
  optionActive: {
    borderColor: THEME.COLORS.primary,
    backgroundColor: THEME.COLORS.primary,
  },
  optionIcon: {
    fontSize: 24,
    marginRight: THEME.SPACING.md,
  },
  optionLabel: {
    fontSize: THEME.FONTS.sizes.lg,
    fontWeight: '600',
    color: THEME.COLORS.text,
  },
  optionLabelActive: {
    color: THEME.COLORS.white,
  },
});

import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSelector } from 'react-redux';
import { Button } from '@sawari-sathi/shared-ui';
import { formatCurrency, formatDate, formatDistance, formatDuration } from '@sawari-sathi/shared-utils';
import { ROUTES } from '../../constants/routes';
import { THEME } from '../../constants/config';

export default function TripReceiptScreen({ navigation }) {
  const { currentRide, pickup, destination, fareEstimate, matchedDriver, paymentMethod } =
    useSelector((state) => state.ride);

  const fare = currentRide?.finalFare ?? fareEstimate?.fare ?? 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>Trip Receipt</Text>
      <Text style={styles.date}>{formatDate(new Date().toISOString())}</Text>

      <View style={styles.card}>
        <Text style={styles.label}>From</Text>
        <Text style={styles.value}>{pickup?.address || '—'}</Text>
        <Text style={[styles.label, styles.mt]}>To</Text>
        <Text style={styles.value}>{destination?.address || '—'}</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.label}>Distance</Text>
          <Text style={styles.value}>
            {fareEstimate ? formatDistance(fareEstimate.distanceKm) : '—'}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Duration</Text>
          <Text style={styles.value}>
            {fareEstimate ? formatDuration(fareEstimate.durationMin) : '—'}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Driver</Text>
          <Text style={styles.value}>{matchedDriver?.name || '—'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Payment</Text>
          <Text style={styles.value}>{paymentMethod || '—'}</Text>
        </View>
        <View style={[styles.row, styles.total]}>
          <Text style={styles.totalLabel}>Total paid</Text>
          <Text style={styles.totalValue}>{formatCurrency(fare)}</Text>
        </View>
      </View>

      <Button
        title="Back to Home"
        onPress={() => navigation.navigate(ROUTES.HOME)}
      />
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
  header: {
    fontSize: THEME.FONTS.sizes.xxl,
    fontWeight: '700',
    color: THEME.COLORS.text,
  },
  date: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.textSecondary,
    marginBottom: THEME.SPACING.lg,
  },
  card: {
    backgroundColor: THEME.COLORS.surface,
    borderRadius: THEME.BORDER_RADIUS.lg,
    padding: THEME.SPACING.md,
    marginBottom: THEME.SPACING.md,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
  },
  label: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.textSecondary,
  },
  value: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.text,
    fontWeight: '500',
    marginTop: THEME.SPACING.xs,
  },
  mt: {
    marginTop: THEME.SPACING.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: THEME.SPACING.sm,
  },
  total: {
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
});

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { formatCurrency, formatDistance, formatDuration } from '@sawari-sathi/shared-utils';
import { THEME } from '../constants/config';

/**
 * @param {Object} props
 * @param {Object} props.fareEstimate
 * @param {string} [props.rideType]
 */
export function FareCard({ fareEstimate, rideType }) {
  if (!fareEstimate) return null;

  const { distanceKm, durationMin, fare, surgeMultiplier, breakdown } = fareEstimate;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Fare Estimate</Text>
        {rideType && (
          <Text style={styles.rideType}>{rideType.toUpperCase()}</Text>
        )}
      </View>

      <Text style={styles.fare}>{formatCurrency(fare)}</Text>

      <View style={styles.row}>
        <Text style={styles.label}>Distance</Text>
        <Text style={styles.value}>{formatDistance(distanceKm)}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>ETA</Text>
        <Text style={styles.value}>{formatDuration(durationMin)}</Text>
      </View>

      {surgeMultiplier > 1 && (
        <View style={styles.surgeBadge}>
          <Text style={styles.surgeText}>
            Surge {surgeMultiplier.toFixed(1)}x active
          </Text>
        </View>
      )}

      {breakdown && (
        <View style={styles.breakdown}>
          <View style={styles.row}>
            <Text style={styles.label}>Base fare</Text>
            <Text style={styles.value}>{formatCurrency(breakdown.base)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Distance</Text>
            <Text style={styles.value}>{formatCurrency(breakdown.distance)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Platform fee</Text>
            <Text style={styles.value}>{formatCurrency(breakdown.platformFee)}</Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: THEME.COLORS.surface,
    borderRadius: THEME.BORDER_RADIUS.lg,
    padding: THEME.SPACING.md,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: THEME.SPACING.sm,
  },
  title: {
    fontSize: THEME.FONTS.sizes.lg,
    fontWeight: '600',
    color: THEME.COLORS.text,
  },
  rideType: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.primary,
    fontWeight: '600',
  },
  fare: {
    fontSize: THEME.FONTS.sizes.hero,
    fontWeight: '700',
    color: THEME.COLORS.primary,
    marginBottom: THEME.SPACING.md,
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
    fontWeight: '500',
  },
  surgeBadge: {
    backgroundColor: THEME.COLORS.warning,
    borderRadius: THEME.BORDER_RADIUS.sm,
    padding: THEME.SPACING.sm,
    marginTop: THEME.SPACING.sm,
  },
  surgeText: {
    fontSize: THEME.FONTS.sizes.sm,
    fontWeight: '600',
    color: THEME.COLORS.black,
    textAlign: 'center',
  },
  breakdown: {
    marginTop: THEME.SPACING.md,
    paddingTop: THEME.SPACING.md,
    borderTopWidth: 1,
    borderTopColor: THEME.COLORS.border,
  },
});

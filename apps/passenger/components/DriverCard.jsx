import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { Avatar } from '@sawari-sathi/shared-ui';
import { RatingStars } from './RatingStars';
import { THEME } from '../constants/config';

/**
 * @param {Object} props
 * @param {Object} props.driver
 * @param {string} [props.eta]
 * @param {string} [props.distance]
 * @param {() => void} [props.onCancel]
 * @param {boolean} [props.showCall]
 */
export function DriverCard({ driver, eta, distance, onCancel, showCall = true }) {
  if (!driver) return null;

  const handleCall = () => {
    if (driver.phone) {
      Linking.openURL(`tel:${driver.phone}`);
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Avatar name={driver.name} size={56} />
        <View style={styles.info}>
          <Text style={styles.name}>{driver.name || 'Driver'}</Text>
          <RatingStars value={driver.rating ?? 5} size={16} readonly />
          <Text style={styles.vehicle}>
            {driver.vehicleModel || driver.vehicleType} · {driver.vehiclePlate || '—'}
          </Text>
        </View>
        {showCall && (
          <TouchableOpacity style={styles.callBtn} onPress={handleCall}>
            <Text style={styles.callText}>📞</Text>
          </TouchableOpacity>
        )}
      </View>
      {(eta || distance) && (
        <View style={styles.metaRow}>
          {eta && <Text style={styles.meta}>ETA: {eta}</Text>}
          {distance && <Text style={styles.meta}>{distance}</Text>}
        </View>
      )}
      {onCancel && (
        <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
          <Text style={styles.cancelText}>Cancel Ride</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: THEME.COLORS.surface,
    borderRadius: THEME.BORDER_RADIUS.lg,
    padding: THEME.SPACING.md,
    shadowColor: THEME.COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  info: {
    flex: 1,
    marginLeft: THEME.SPACING.md,
  },
  name: {
    fontSize: THEME.FONTS.sizes.lg,
    fontWeight: '700',
    color: THEME.COLORS.text,
  },
  vehicle: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.textSecondary,
    marginTop: THEME.SPACING.xs,
  },
  callBtn: {
    width: 44,
    height: 44,
    borderRadius: THEME.BORDER_RADIUS.full,
    backgroundColor: THEME.COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callText: {
    fontSize: THEME.FONTS.sizes.xl,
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
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.textSecondary,
  },
  cancelBtn: {
    marginTop: THEME.SPACING.md,
    alignItems: 'center',
    paddingVertical: THEME.SPACING.sm,
  },
  cancelText: {
    color: THEME.COLORS.danger,
    fontWeight: '600',
    fontSize: THEME.FONTS.sizes.md,
  },
});

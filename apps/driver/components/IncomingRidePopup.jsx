import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { BottomSheet, Button, LoadingOverlay } from '@sawari-sathi/shared-ui';
import { formatCurrency } from '@sawari-sathi/shared-utils';
import { acceptRide, declineRide } from '../store/tripSlice';
import { INCOMING_REQUEST_TIMEOUT_MS, THEME } from '../constants/config';

export function IncomingRidePopup({ onAccepted }) {
  const dispatch = useDispatch();
  const { incomingRequest, isLoading } = useSelector((state) => state.trip);
  const [timeLeft, setTimeLeft] = useState(INCOMING_REQUEST_TIMEOUT_MS / 1000);

  useEffect(() => {
    if (!incomingRequest) return undefined;

    setTimeLeft(INCOMING_REQUEST_TIMEOUT_MS / 1000);
    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(interval);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [incomingRequest]);

  if (!incomingRequest) return null;

  const handleAccept = async () => {
    const result = await dispatch(acceptRide(incomingRequest.tripId));
    if (!result.error) {
      onAccepted?.(result.payload);
    }
  };

  const handleDecline = async () => {
    await dispatch(declineRide(incomingRequest.tripId));
  };

  return (
    <BottomSheet snapPoints={[0.45]}>
      <LoadingOverlay visible={isLoading} />
      <Text style={styles.title}>New ride request</Text>
      <Text style={styles.timer}>Respond in {timeLeft}s</Text>

      <View style={styles.row}>
        <Text style={styles.label}>Pickup</Text>
        <Text style={styles.value} numberOfLines={2}>
          {incomingRequest.pickup?.address || 'Pickup location'}
        </Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Destination</Text>
        <Text style={styles.value} numberOfLines={2}>
          {incomingRequest.destination?.address || 'Destination'}
        </Text>
      </View>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Text style={styles.metaLabel}>Fare</Text>
          <Text style={styles.metaValue}>{formatCurrency(incomingRequest.fare)}</Text>
        </View>
        <View style={styles.metaItem}>
          <Text style={styles.metaLabel}>Distance</Text>
          <Text style={styles.metaValue}>{incomingRequest.distanceKm?.toFixed(1) ?? '—'} km</Text>
        </View>
        <View style={styles.metaItem}>
          <Text style={styles.metaLabel}>ETA</Text>
          <Text style={styles.metaValue}>{incomingRequest.eta ?? '—'} min</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Button
          title="Decline"
          variant="secondary"
          onPress={handleDecline}
          loading={isLoading}
          style={styles.declineBtn}
        />
        <Button
          title="Accept"
          onPress={handleAccept}
          loading={isLoading}
          style={styles.acceptBtn}
        />
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: THEME.FONTS.sizes.xxl,
    fontWeight: '700',
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.xs,
  },
  timer: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.warning,
    marginBottom: THEME.SPACING.md,
  },
  row: {
    marginBottom: THEME.SPACING.sm,
  },
  label: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.textSecondary,
  },
  value: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.text,
    fontWeight: '500',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: THEME.SPACING.md,
    padding: THEME.SPACING.md,
    backgroundColor: THEME.COLORS.background,
    borderRadius: THEME.BORDER_RADIUS.md,
  },
  metaItem: {
    alignItems: 'center',
  },
  metaLabel: {
    fontSize: THEME.FONTS.sizes.xs,
    color: THEME.COLORS.textSecondary,
  },
  metaValue: {
    fontSize: THEME.FONTS.sizes.lg,
    fontWeight: '700',
    color: THEME.COLORS.secondary,
    marginTop: THEME.SPACING.xs,
  },
  actions: {
    flexDirection: 'row',
    gap: THEME.SPACING.sm,
    marginTop: THEME.SPACING.md,
  },
  declineBtn: {
    flex: 1,
  },
  acceptBtn: {
    flex: 1,
  },
});

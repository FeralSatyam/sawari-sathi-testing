import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Button, LoadingOverlay } from '@sawari-sathi/shared-ui';
import { RatingStars } from '../../components/RatingStars';
import { formatCurrency } from '@sawari-sathi/shared-utils';
import api from '../../services/api';
import { RATING_ENDPOINTS } from '../../constants/api';
import * as paymentService from '../../services/paymentService';
import { clearRide } from '../../store/rideSlice';
import { ROUTES } from '../../constants/routes';
import { THEME } from '../../constants/config';

export default function PaymentSuccessScreen({ navigation, route }) {
  const dispatch = useDispatch();
  const { currentRide, matchedDriver, fareEstimate } = useSelector(
    (state) => state.ride
  );
  const [rating, setRating] = useState(5);
  const [loading, setLoading] = useState(false);
  const method = route.params?.method;

  const fare = currentRide?.finalFare ?? fareEstimate?.fare ?? 0;

  const handleCashConfirm = async () => {
    if (method === 'cash' && currentRide?._id) {
      setLoading(true);
      try {
        await paymentService.confirmCash(currentRide._id);
      } catch {
        // Continue to rating even if confirm fails in dev
      }
      setLoading(false);
    }
  };

  useEffect(() => {
    handleCashConfirm();
  }, []);

  const submitRating = async () => {
    if (!currentRide?._id || !matchedDriver?.driverId) {
      finish();
      return;
    }
    setLoading(true);
    try {
      await api.post(RATING_ENDPOINTS.CREATE, {
        tripId: currentRide._id,
        targetUserId: matchedDriver.driverId,
        stars: rating,
      });
    } catch {
      // Rating optional
    }
    setLoading(false);
    finish();
  };

  const finish = () => {
    dispatch(clearRide());
    navigation.getParent()?.reset({
      index: 0,
      routes: [{ name: ROUTES.HOME }],
    });
  };

  return (
    <View style={styles.container}>
      <LoadingOverlay visible={loading} />
      <Text style={styles.checkmark}>✅</Text>
      <Text style={styles.title}>Payment Successful!</Text>
      <Text style={styles.fare}>{formatCurrency(fare)}</Text>

      <View style={styles.receipt}>
        <Text style={styles.receiptLabel}>Trip ID</Text>
        <Text style={styles.receiptValue}>{currentRide?._id || '—'}</Text>
      </View>

      <Text style={styles.rateLabel}>Rate your driver</Text>
      <RatingStars value={rating} onChange={setRating} size={36} />

      <Button title="Done" onPress={submitRating} loading={loading} style={styles.doneBtn} />
      <Button
        title="View Receipt"
        variant="secondary"
        onPress={() => navigation.navigate(ROUTES.TRIP_RECEIPT)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.COLORS.background,
    padding: THEME.SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    fontSize: 64,
    marginBottom: THEME.SPACING.md,
  },
  title: {
    fontSize: THEME.FONTS.sizes.xxl,
    fontWeight: '700',
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.sm,
  },
  fare: {
    fontSize: THEME.FONTS.sizes.hero,
    fontWeight: '700',
    color: THEME.COLORS.secondary,
    marginBottom: THEME.SPACING.lg,
  },
  receipt: {
    backgroundColor: THEME.COLORS.surface,
    borderRadius: THEME.BORDER_RADIUS.md,
    padding: THEME.SPACING.md,
    width: '100%',
    marginBottom: THEME.SPACING.lg,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
  },
  receiptLabel: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.textSecondary,
  },
  receiptValue: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.text,
    fontWeight: '600',
    marginTop: THEME.SPACING.xs,
  },
  rateLabel: {
    fontSize: THEME.FONTS.sizes.lg,
    fontWeight: '600',
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.md,
  },
  doneBtn: {
    width: '100%',
    marginTop: THEME.SPACING.lg,
    marginBottom: THEME.SPACING.sm,
  },
});

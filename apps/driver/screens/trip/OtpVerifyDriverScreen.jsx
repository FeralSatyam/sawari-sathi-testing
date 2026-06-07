import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { OtpInput, LoadingOverlay } from '@sawari-sathi/shared-ui';
import { verifyBoardingOtp } from '../../store/tripSlice';
import { ROUTES } from '../../constants/routes';
import { THEME } from '../../constants/config';

export default function OtpVerifyDriverScreen() {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const { currentTrip, isLoading, error } = useSelector((state) => state.trip);
  const [hasError, setHasError] = useState(false);

  const handleVerify = useCallback(
    async (otp) => {
      setHasError(false);
      const result = await dispatch(
        verifyBoardingOtp({ tripId: currentTrip._id, otp })
      );
      if (result.error) {
        setHasError(true);
        return;
      }
      navigation.replace(ROUTES.ACTIVE_TRIP);
    },
    [currentTrip, dispatch, navigation]
  );

  return (
    <View style={styles.container}>
      <LoadingOverlay visible={isLoading} />
      <Text style={styles.title}>Verify passenger OTP</Text>
      <Text style={styles.subtitle}>
        Ask the passenger for their 6-digit boarding code
      </Text>

      <OtpInput onComplete={handleVerify} hasError={hasError} />

      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.COLORS.background,
    padding: THEME.SPACING.lg,
    justifyContent: 'center',
  },
  title: {
    fontSize: THEME.FONTS.sizes.xxl,
    fontWeight: '700',
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.xs,
  },
  subtitle: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.textSecondary,
    marginBottom: THEME.SPACING.xl,
  },
  error: {
    color: THEME.COLORS.error,
    fontSize: THEME.FONTS.sizes.sm,
    marginTop: THEME.SPACING.md,
    textAlign: 'center',
  },
});

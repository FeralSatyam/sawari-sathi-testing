import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Button, LoadingOverlay } from '@sawari-sathi/shared-ui';
import { OtpInput } from '../../components/OtpInput';
import { useAuth } from '../../hooks/useAuth';
import { ROUTES } from '../../constants/routes';
import { OTP_RESEND_SECONDS, THEME } from '../../constants/config';

export default function OtpVerifyScreen({ navigation, route }) {
  const { phone } = route.params;
  const { verifyOtp, sendOtp, isLoading, error, clearError } = useAuth();
  const [timer, setTimer] = useState(OTP_RESEND_SECONDS);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (timer <= 0) return undefined;
    const interval = setInterval(() => setTimer((t) => t - 1), 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const handleVerify = useCallback(
    async (otp) => {
      clearError();
      setHasError(false);
      const result = await verifyOtp(phone, otp);
      if (result.error) {
        setHasError(true);
        return;
      }
      const user = result.payload?.user;
      if (!user?.name || user.name.length < 2) {
        navigation.replace(ROUTES.PROFILE_SETUP);
      }
    },
    [phone, verifyOtp, clearError, navigation]
  );

  const handleResend = async () => {
    if (timer > 0) return;
    clearError();
    await sendOtp(phone);
    setTimer(OTP_RESEND_SECONDS);
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      <LoadingOverlay visible={isLoading} />
      <Text style={styles.title}>Verify OTP</Text>
      <Text style={styles.subtitle}>Code sent to +977 {phone}</Text>

      <OtpInput onComplete={handleVerify} hasError={hasError} />

      {error && <Text style={styles.error}>{error}</Text>}

      <Text style={styles.timer}>
        {timer > 0 ? `Resend in ${formatTime(timer)}` : 'You can resend OTP now'}
      </Text>

      <TouchableOpacity
        onPress={handleResend}
        disabled={timer > 0 || isLoading}
        style={timer > 0 ? styles.resendDisabled : null}
      >
        <Text style={[styles.resend, timer > 0 && styles.resendMuted]}>Resend OTP</Text>
      </TouchableOpacity>

      <Button title="Verify" onPress={() => {}} disabled style={styles.hiddenBtn} />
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
  timer: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.textSecondary,
    textAlign: 'center',
    marginTop: THEME.SPACING.lg,
  },
  resend: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.primary,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: THEME.SPACING.sm,
  },
  resendMuted: {
    color: THEME.COLORS.textSecondary,
  },
  resendDisabled: {
    opacity: 0.5,
  },
  hiddenBtn: {
    display: 'none',
  },
});

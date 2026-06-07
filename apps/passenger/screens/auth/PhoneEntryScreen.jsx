import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Input, Button, LoadingOverlay } from '@sawari-sathi/shared-ui';
import { validatePhone } from '@sawari-sathi/shared-utils';
import { useAuth } from '../../hooks/useAuth';
import { ROUTES } from '../../constants/routes';
import { THEME } from '../../constants/config';

export default function PhoneEntryScreen({ navigation }) {
  const { sendOtp, isLoading, error, clearError } = useAuth();
  const [phone, setPhone] = useState('');
  const [localError, setLocalError] = useState('');

  const handleSendOtp = async () => {
    clearError();
    const validation = validatePhone(phone);
    if (!validation.valid) {
      setLocalError(validation.error);
      return;
    }
    setLocalError('');
    const result = await sendOtp(phone);
    if (!result.error) {
      navigation.navigate(ROUTES.OTP_VERIFY, { phone });
    }
  };

  return (
    <View style={styles.container}>
      <LoadingOverlay visible={isLoading} />
      <Text style={styles.title}>Enter your phone</Text>
      <Text style={styles.subtitle}>We'll send you a verification code</Text>

      <View style={styles.phoneRow}>
        <View style={styles.countryCode}>
          <Text style={styles.countryText}>+977</Text>
        </View>
        <View style={styles.phoneInput}>
          <Input
            placeholder="98XXXXXXXX"
            value={phone}
            onChangeText={(text) => setPhone(text.replace(/\D/g, '').slice(0, 10))}
            keyboardType="phone-pad"
            maxLength={10}
          />
        </View>
      </View>

      {(localError || error) && (
        <Text style={styles.error}>{localError || error}</Text>
      )}

      <Button title="Send OTP" onPress={handleSendOtp} loading={isLoading} />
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
  phoneRow: {
    flexDirection: 'row',
    marginBottom: THEME.SPACING.md,
    gap: THEME.SPACING.sm,
  },
  countryCode: {
    backgroundColor: THEME.COLORS.surface,
    borderRadius: THEME.BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
    paddingHorizontal: THEME.SPACING.md,
    justifyContent: 'center',
    height: 52,
  },
  countryText: {
    fontSize: THEME.FONTS.sizes.lg,
    fontWeight: '600',
    color: THEME.COLORS.text,
  },
  phoneInput: {
    flex: 1,
  },
  error: {
    color: THEME.COLORS.error,
    fontSize: THEME.FONTS.sizes.sm,
    marginBottom: THEME.SPACING.md,
  },
});

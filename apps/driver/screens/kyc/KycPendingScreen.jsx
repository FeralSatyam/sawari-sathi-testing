import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Button, LoadingOverlay } from '@sawari-sathi/shared-ui';
import * as kycService from '../../services/kycService';
import { THEME } from '../../constants/config';

export default function KycPendingScreen() {
  const [status, setStatus] = useState('pending');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkStatus();
  }, []);

  async function checkStatus() {
    setLoading(true);
    try {
      const data = await kycService.getKycStatus();
      setStatus(data.kycStatus ?? 'pending');
    } catch {
      setStatus('pending');
    } finally {
      setLoading(false);
    }
  }

  const statusMessages = {
    pending: {
      icon: '⏳',
      title: 'Verification in progress',
      message: 'Our team is reviewing your documents. This usually takes 24–48 hours.',
    },
    rejected: {
      icon: '❌',
      title: 'Verification rejected',
      message: 'Some documents were rejected. Please update and resubmit from the KYC home screen.',
    },
    approved: {
      icon: '✅',
      title: 'You are verified!',
      message: 'Your account is approved. Restart the app to start driving.',
    },
  };

  const info = statusMessages[status] || statusMessages.pending;

  return (
    <View style={styles.container}>
      <LoadingOverlay visible={loading} />
      <Text style={styles.icon}>{info.icon}</Text>
      <Text style={styles.title}>{info.title}</Text>
      <Text style={styles.message}>{info.message}</Text>
      <Button title="Refresh Status" variant="secondary" onPress={checkStatus} loading={loading} />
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
  icon: {
    fontSize: 64,
    marginBottom: THEME.SPACING.lg,
  },
  title: {
    fontSize: THEME.FONTS.sizes.xxl,
    fontWeight: '700',
    color: THEME.COLORS.text,
    textAlign: 'center',
    marginBottom: THEME.SPACING.sm,
  },
  message: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: THEME.SPACING.xl,
    lineHeight: 22,
  },
});

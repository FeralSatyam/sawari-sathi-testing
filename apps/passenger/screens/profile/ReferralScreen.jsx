import React from 'react';
import { View, Text, StyleSheet, Share } from 'react-native';
import { Button } from '@sawari-sathi/shared-ui';
import { useAuth } from '../../hooks/useAuth';
import { THEME } from '../../constants/config';

export default function ReferralScreen() {
  const { user } = useAuth();
  const referralCode = `SAWARI${user?.phone?.slice(-4) || '0000'}`;

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Join Sawari Sathi with my code ${referralCode} and get NPR 50 off your first ride! Download: https://sawarisathi.com`,
      });
    } catch {
      // User cancelled
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>🎁</Text>
      <Text style={styles.title}>Refer & Earn</Text>
      <Text style={styles.subtitle}>
        Share your code with friends. You both earn NPR 50 when they complete their first ride.
      </Text>

      <View style={styles.codeCard}>
        <Text style={styles.codeLabel}>Your referral code</Text>
        <Text style={styles.code}>{referralCode}</Text>
      </View>

      <View style={styles.statsCard}>
        <Text style={styles.statValue}>0</Text>
        <Text style={styles.statLabel}>Referrals completed</Text>
        <Text style={styles.statValue}>NPR 0</Text>
        <Text style={styles.statLabel}>Total earned</Text>
      </View>

      <Button title="Share Code" onPress={handleShare} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.COLORS.background,
    padding: THEME.SPACING.lg,
    alignItems: 'center',
  },
  emoji: {
    fontSize: 64,
    marginBottom: THEME.SPACING.md,
  },
  title: {
    fontSize: THEME.FONTS.sizes.xxl,
    fontWeight: '700',
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.sm,
  },
  subtitle: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: THEME.SPACING.xl,
  },
  codeCard: {
    backgroundColor: THEME.COLORS.surface,
    borderRadius: THEME.BORDER_RADIUS.lg,
    padding: THEME.SPACING.lg,
    width: '100%',
    alignItems: 'center',
    marginBottom: THEME.SPACING.lg,
    borderWidth: 2,
    borderColor: THEME.COLORS.primary,
  },
  codeLabel: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.textSecondary,
  },
  code: {
    fontSize: THEME.FONTS.sizes.hero,
    fontWeight: '800',
    color: THEME.COLORS.primary,
    letterSpacing: 4,
    marginTop: THEME.SPACING.sm,
  },
  statsCard: {
    backgroundColor: THEME.COLORS.surface,
    borderRadius: THEME.BORDER_RADIUS.lg,
    padding: THEME.SPACING.lg,
    width: '100%',
    alignItems: 'center',
    marginBottom: THEME.SPACING.xl,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
  },
  statValue: {
    fontSize: THEME.FONTS.sizes.xxl,
    fontWeight: '700',
    color: THEME.COLORS.text,
    marginTop: THEME.SPACING.sm,
  },
  statLabel: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.textSecondary,
    marginBottom: THEME.SPACING.sm,
  },
});

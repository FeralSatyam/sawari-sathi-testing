import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { LoadingOverlay, TierBadge } from '@sawari-sathi/shared-ui';
import { TIER_THRESHOLDS } from '@sawari-sathi/shared-utils';
import api, { unwrapResponse } from '../../services/api';
import { REWARDS_ENDPOINTS } from '../../constants/api';
import { THEME } from '../../constants/config';

export default function RewardsDashboardScreen() {
  const [summary, setSummary] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRewards();
  }, []);

  async function loadRewards() {
    setLoading(true);
    try {
      const [summaryRes, historyRes] = await Promise.all([
        api.get(REWARDS_ENDPOINTS.ME),
        api.get(REWARDS_ENDPOINTS.HISTORY, { params: { page: 1, limit: 20 } }),
      ]);
      setSummary(unwrapResponse(summaryRes));
      const historyData = historyRes.data?.data?.rewards ?? [];
      setHistory(historyData);
    } catch {
      setSummary({ tier: 'bronze', points: 0, totalRides: 0 });
    } finally {
      setLoading(false);
    }
  }

  const tier = summary?.tier || 'bronze';
  const points = summary?.points ?? 0;
  const totalRides = summary?.totalRides ?? 0;
  const nextTier = tier === 'bronze' ? 'silver' : tier === 'silver' ? 'gold' : tier === 'gold' ? 'platinum' : null;
  const nextThreshold = nextTier ? TIER_THRESHOLDS[nextTier] : TIER_THRESHOLDS.platinum;
  const progress = nextTier ? Math.min(totalRides / nextThreshold, 1) : 1;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <LoadingOverlay visible={loading} />
      <Text style={styles.title}>Driver Rewards</Text>

      <View style={styles.header}>
        <TierBadge tier={tier} />
        <Text style={styles.points}>{points} points</Text>
        <Text style={styles.rides}>{totalRides} trips completed</Text>
      </View>

      {nextTier && (
        <View style={styles.progressSection}>
          <Text style={styles.progressLabel}>
            Progress to {nextTier}: {totalRides}/{nextThreshold} trips
          </Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
          </View>
        </View>
      )}

      <Text style={styles.sectionTitle}>Rewards history</Text>
      {history.length === 0 ? (
        <Text style={styles.empty}>No reward activity yet</Text>
      ) : (
        history.map((item) => (
          <View key={item._id} style={styles.historyItem}>
            <Text style={styles.historyDesc}>{item.description}</Text>
            <Text style={styles.historyPoints}>+{item.points} pts</Text>
          </View>
        ))
      )}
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
  title: {
    fontSize: THEME.FONTS.sizes.xxl,
    fontWeight: '700',
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: THEME.SPACING.xl,
  },
  points: {
    fontSize: THEME.FONTS.sizes.hero,
    fontWeight: '700',
    color: THEME.COLORS.secondary,
    marginTop: THEME.SPACING.md,
  },
  rides: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.textSecondary,
    marginTop: THEME.SPACING.xs,
  },
  progressSection: {
    marginBottom: THEME.SPACING.xl,
  },
  progressLabel: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.sm,
  },
  progressBar: {
    height: 8,
    backgroundColor: THEME.COLORS.border,
    borderRadius: THEME.BORDER_RADIUS.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: THEME.COLORS.secondary,
  },
  sectionTitle: {
    fontSize: THEME.FONTS.sizes.lg,
    fontWeight: '600',
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.md,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: THEME.COLORS.surface,
    padding: THEME.SPACING.md,
    borderRadius: THEME.BORDER_RADIUS.md,
    marginBottom: THEME.SPACING.sm,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
  },
  historyDesc: {
    flex: 1,
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.text,
  },
  historyPoints: {
    fontSize: THEME.FONTS.sizes.md,
    fontWeight: '700',
    color: THEME.COLORS.secondary,
  },
  empty: {
    color: THEME.COLORS.textSecondary,
    textAlign: 'center',
    padding: THEME.SPACING.lg,
  },
});

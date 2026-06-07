import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { LoadingOverlay } from '@sawari-sathi/shared-ui';
import { formatCurrency } from '@sawari-sathi/shared-utils';
import { fetchEarnings, setSelectedPeriod } from '../../store/earningsSlice';
import { THEME } from '../../constants/config';

const PERIODS = [
  { key: 'today', label: 'Today' },
  { key: 'week', label: 'This Week' },
  { key: 'month', label: 'This Month' },
];

export default function EarningsHomeScreen() {
  const dispatch = useDispatch();
  const { selectedPeriod, today, week, month, isLoading } = useSelector(
    (state) => state.earnings
  );

  const data = { today, week, month }[selectedPeriod];

  useEffect(() => {
    dispatch(fetchEarnings(selectedPeriod));
  }, [dispatch, selectedPeriod]);

  const handlePeriodChange = (period) => {
    dispatch(setSelectedPeriod(period));
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <LoadingOverlay visible={isLoading} />
      <Text style={styles.title}>Earnings</Text>

      <View style={styles.periodRow}>
        {PERIODS.map((p) => (
          <TouchableOpacity
            key={p.key}
            style={[styles.periodChip, selectedPeriod === p.key && styles.periodChipActive]}
            onPress={() => handlePeriodChange(p.key)}
          >
            <Text
              style={[
                styles.periodText,
                selectedPeriod === p.key && styles.periodTextActive,
              ]}
            >
              {p.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Total earnings</Text>
        <Text style={styles.cardValue}>
          {formatCurrency(data?.totalEarnings ?? 0)}
        </Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{data?.tripCount ?? 0}</Text>
          <Text style={styles.statLabel}>Trips</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{formatCurrency(data?.avgFare ?? 0)}</Text>
          <Text style={styles.statLabel}>Avg fare</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{data?.onlineHours ?? 0}h</Text>
          <Text style={styles.statLabel}>Online</Text>
        </View>
      </View>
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
  periodRow: {
    flexDirection: 'row',
    gap: THEME.SPACING.sm,
    marginBottom: THEME.SPACING.lg,
  },
  periodChip: {
    paddingHorizontal: THEME.SPACING.md,
    paddingVertical: THEME.SPACING.sm,
    borderRadius: THEME.BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
    backgroundColor: THEME.COLORS.surface,
  },
  periodChipActive: {
    borderColor: THEME.COLORS.secondary,
    backgroundColor: THEME.COLORS.secondary,
  },
  periodText: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.text,
  },
  periodTextActive: {
    color: THEME.COLORS.white,
    fontWeight: '600',
  },
  card: {
    backgroundColor: THEME.COLORS.surface,
    padding: THEME.SPACING.xl,
    borderRadius: THEME.BORDER_RADIUS.lg,
    alignItems: 'center',
    marginBottom: THEME.SPACING.lg,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
  },
  cardLabel: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.textSecondary,
  },
  cardValue: {
    fontSize: THEME.FONTS.sizes.hero,
    fontWeight: '800',
    color: THEME.COLORS.secondary,
    marginTop: THEME.SPACING.sm,
  },
  statsRow: {
    flexDirection: 'row',
    gap: THEME.SPACING.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: THEME.COLORS.surface,
    padding: THEME.SPACING.md,
    borderRadius: THEME.BORDER_RADIUS.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
  },
  statValue: {
    fontSize: THEME.FONTS.sizes.lg,
    fontWeight: '700',
    color: THEME.COLORS.text,
  },
  statLabel: {
    fontSize: THEME.FONTS.sizes.xs,
    color: THEME.COLORS.textSecondary,
    marginTop: THEME.SPACING.xs,
  },
});

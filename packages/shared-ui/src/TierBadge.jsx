import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { THEME } from '@sawari-sathi/shared-utils';

const TIER_COLORS = {
  bronze: '#CD7F32',
  silver: '#A8A9AD',
  gold: '#FFD700',
  platinum: '#E5E4E2',
};

/**
 * @param {Object} props
 * @param {'bronze'|'silver'|'gold'|'platinum'} props.tier
 * @param {number} [props.size]
 */
export function TierBadge({ tier = 'bronze', size = 'md' }) {
  const color = TIER_COLORS[tier] || TIER_COLORS.bronze;
  const isLarge = size === 'lg';

  return (
    <View style={[styles.badge, { backgroundColor: color }, isLarge && styles.badgeLg]}>
      <Text style={[styles.text, isLarge && styles.textLg]}>
        {tier.charAt(0).toUpperCase() + tier.slice(1)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: THEME.SPACING.md,
    paddingVertical: THEME.SPACING.xs,
    borderRadius: THEME.BORDER_RADIUS.full,
  },
  badgeLg: {
    paddingHorizontal: THEME.SPACING.lg,
    paddingVertical: THEME.SPACING.sm,
  },
  text: {
    fontSize: THEME.FONTS.sizes.sm,
    fontWeight: '700',
    color: THEME.COLORS.text,
  },
  textLg: {
    fontSize: THEME.FONTS.sizes.lg,
  },
});

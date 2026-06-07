import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { THEME } from '@sawari-sathi/shared-utils';

/**
 * @param {Object} props
 * @param {number} value
 * @param {(rating: number) => void} [props.onChange]
 * @param {boolean} [props.readonly]
 * @param {number} [props.size]
 */
export function RatingStars({ value = 0, onChange, readonly = false, size = 28 }) {
  return (
    <View style={styles.row}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= value;
        const Star = readonly ? View : TouchableOpacity;
        return (
          <Star
            key={star}
            onPress={readonly ? undefined : () => onChange?.(star)}
            style={styles.star}
          >
            <Text style={{ fontSize: size, color: filled ? THEME.COLORS.warning : THEME.COLORS.border }}>
              ★
            </Text>
          </Star>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: THEME.SPACING.xs,
  },
  star: {
    padding: 2,
  },
});

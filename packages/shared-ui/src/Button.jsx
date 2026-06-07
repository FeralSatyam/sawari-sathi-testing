import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { THEME } from '@sawari-sathi/shared-utils';

/**
 * @param {Object} props
 * @param {'primary'|'secondary'|'danger'} [props.variant]
 * @param {string} props.title
 * @param {() => void} props.onPress
 * @param {boolean} [props.loading]
 * @param {boolean} [props.disabled]
 * @param {object} [props.style]
 */
export function Button({ variant = 'primary', title, onPress, loading = false, disabled = false, style }) {
  const isDisabled = disabled || loading;
  const variantStyles = {
    primary: { bg: THEME.COLORS.primary, text: THEME.COLORS.white },
    secondary: { bg: THEME.COLORS.surface, text: THEME.COLORS.primary, border: THEME.COLORS.primary },
    danger: { bg: THEME.COLORS.danger, text: THEME.COLORS.white },
  };
  const v = variantStyles[variant];

  return (
    <TouchableOpacity
      style={[
        styles.button,
        { backgroundColor: v.bg, borderColor: v.border || 'transparent' },
        v.border ? styles.outlined : null,
        isDisabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={v.text} />
      ) : (
        <Text style={[styles.text, { color: v.text }]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: THEME.SPACING.md,
    paddingHorizontal: THEME.SPACING.lg,
    borderRadius: THEME.BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  outlined: {
    borderWidth: 1.5,
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontSize: THEME.FONTS.sizes.lg,
    fontWeight: '600',
  },
});

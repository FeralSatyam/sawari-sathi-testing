import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { THEME } from '@sawari-sathi/shared-utils';

/**
 * @param {Object} props
 * @param {string} [props.label]
 * @param {string} [props.error]
 * @param {object} [props.inputProps]
 */
export function Input({ label, error, ...inputProps }) {
  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        style={[styles.input, error ? styles.inputError : null]}
        placeholderTextColor={THEME.COLORS.textSecondary}
        {...inputProps}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: THEME.SPACING.md,
  },
  label: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.xs,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
    borderRadius: THEME.BORDER_RADIUS.md,
    paddingHorizontal: THEME.SPACING.md,
    paddingVertical: THEME.SPACING.sm + 4,
    fontSize: THEME.FONTS.sizes.lg,
    color: THEME.COLORS.text,
    backgroundColor: THEME.COLORS.surface,
  },
  inputError: {
    borderColor: THEME.COLORS.error,
  },
  error: {
    color: THEME.COLORS.error,
    fontSize: THEME.FONTS.sizes.sm,
    marginTop: THEME.SPACING.xs,
  },
});

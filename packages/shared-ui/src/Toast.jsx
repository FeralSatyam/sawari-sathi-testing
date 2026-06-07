import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { THEME } from '@sawari-sathi/shared-utils';

const TYPE_COLORS = {
  success: THEME.COLORS.success,
  error: THEME.COLORS.error,
  info: THEME.COLORS.primary,
};

/**
 * @param {Object} props
 * @param {string} props.message
 * @param {'success'|'error'|'info'} [props.type]
 * @param {boolean} props.visible
 * @param {() => void} props.onDismiss
 * @param {number} [props.duration]
 */
export function Toast({ message, type = 'info', visible, onDismiss, duration = 3000 }) {
  const opacity = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }).start();
      const timer = setTimeout(() => {
        Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => onDismiss());
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [visible, duration, onDismiss, opacity]);

  if (!visible) return null;

  return (
    <Animated.View style={[styles.container, { opacity, backgroundColor: TYPE_COLORS[type] }]}>
      <Text style={styles.text}>{message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: THEME.SPACING.md,
    right: THEME.SPACING.md,
    padding: THEME.SPACING.md,
    borderRadius: THEME.BORDER_RADIUS.md,
    zIndex: 9999,
  },
  text: {
    color: THEME.COLORS.white,
    fontSize: THEME.FONTS.sizes.md,
    fontWeight: '500',
    textAlign: 'center',
  },
});

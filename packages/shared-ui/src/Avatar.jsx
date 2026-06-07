import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { THEME } from '@sawari-sathi/shared-utils';

/**
 * @param {Object} props
 * @param {string} [props.uri]
 * @param {string} [props.name]
 * @param {number} [props.size]
 */
export function Avatar({ uri, name = '', size = 48 }) {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={[styles.image, { width: size, height: size, borderRadius: size / 2 }]}
      />
    );
  }

  return (
    <View style={[styles.fallback, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.initials, { fontSize: size * 0.35 }]}>{initials || '?'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    backgroundColor: THEME.COLORS.border,
  },
  fallback: {
    backgroundColor: THEME.COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: THEME.COLORS.white,
    fontWeight: '700',
  },
});

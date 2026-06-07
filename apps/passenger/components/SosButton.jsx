import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { THEME } from '../constants/config';
import { ROUTES } from '../constants/routes';

/**
 * @param {Object} props
 * @param {object} [props.style]
 */
export function SosButton({ style }) {
  const navigation = useNavigation();

  return (
    <TouchableOpacity
      style={[styles.button, style]}
      onPress={() => navigation.navigate(ROUTES.SOS)}
      activeOpacity={0.85}
    >
      <Text style={styles.text}>SOS</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 56,
    height: 56,
    borderRadius: THEME.BORDER_RADIUS.full,
    backgroundColor: THEME.COLORS.danger,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: THEME.COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 6,
  },
  text: {
    color: THEME.COLORS.white,
    fontWeight: '800',
    fontSize: THEME.FONTS.sizes.md,
    letterSpacing: 1,
  },
});

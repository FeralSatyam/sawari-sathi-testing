import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Button } from '@sawari-sathi/shared-ui';
import { setRideType } from '../../store/rideSlice';
import { ROUTES } from '../../constants/routes';
import { THEME } from '../../constants/config';

const RIDE_TYPES = [
  { key: 'bike', label: 'Bike', emoji: '🏍️', desc: 'Fast & affordable' },
  { key: 'scooty', label: 'Scooty', emoji: '🛵', desc: 'Comfortable city rides' },
  { key: 'electric', label: 'Electric', emoji: '⚡', desc: 'Eco-friendly option' },
];

export default function RideTypeSelectScreen({ navigation }) {
  const dispatch = useDispatch();
  const { rideType } = useSelector((state) => state.ride);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Choose your ride</Text>
      {RIDE_TYPES.map((type) => (
        <TouchableOpacity
          key={type.key}
          style={[styles.card, rideType === type.key && styles.cardActive]}
          onPress={() => dispatch(setRideType(type.key))}
        >
          <Text style={styles.emoji}>{type.emoji}</Text>
          <View style={styles.info}>
            <Text style={[styles.label, rideType === type.key && styles.labelActive]}>
              {type.label}
            </Text>
            <Text style={[styles.desc, rideType === type.key && styles.descActive]}>
              {type.desc}
            </Text>
          </View>
        </TouchableOpacity>
      ))}
      <Button
        title="Continue"
        onPress={() => navigation.navigate(ROUTES.REQUEST_RIDE)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: THEME.SPACING.lg,
    backgroundColor: THEME.COLORS.background,
  },
  title: {
    fontSize: THEME.FONTS.sizes.xxl,
    fontWeight: '700',
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.lg,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.COLORS.surface,
    borderRadius: THEME.BORDER_RADIUS.lg,
    padding: THEME.SPACING.md,
    marginBottom: THEME.SPACING.md,
    borderWidth: 2,
    borderColor: THEME.COLORS.border,
  },
  cardActive: {
    borderColor: THEME.COLORS.primary,
    backgroundColor: THEME.COLORS.primary,
  },
  emoji: {
    fontSize: 36,
    marginRight: THEME.SPACING.md,
  },
  info: {
    flex: 1,
  },
  label: {
    fontSize: THEME.FONTS.sizes.lg,
    fontWeight: '700',
    color: THEME.COLORS.text,
  },
  labelActive: {
    color: THEME.COLORS.white,
  },
  desc: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.textSecondary,
    marginTop: THEME.SPACING.xs,
  },
  descActive: {
    color: THEME.COLORS.white,
    opacity: 0.9,
  },
});

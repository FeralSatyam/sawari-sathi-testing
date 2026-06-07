import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useSelector } from 'react-redux';
import { ROUTES } from '../../constants/routes';
import { THEME } from '../../constants/config';

export default function SplashScreen({ navigation }) {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const scaleAnim = useRef(new Animated.Value(0.5)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }),
      Animated.timing(opacityAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
    ]).start();
  }, [scaleAnim, opacityAnim]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (isAuthenticated) {
        return;
      }
      navigation.replace(ROUTES.PHONE_ENTRY);
    }, 2500);

    return () => clearTimeout(timer);
  }, [isAuthenticated, navigation]);

  return (
    <View style={styles.container}>
      <Animated.View style={{ transform: [{ scale: scaleAnim }], opacity: opacityAnim }}>
        <Text style={styles.logo}>🏍️</Text>
        <Text style={styles.title}>Sawari Sathi</Text>
        <Text style={styles.subtitle}>Driver — Earn on your schedule</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    fontSize: 72,
    textAlign: 'center',
  },
  title: {
    fontSize: THEME.FONTS.sizes.hero,
    fontWeight: '800',
    color: THEME.COLORS.white,
    textAlign: 'center',
    marginTop: THEME.SPACING.md,
  },
  subtitle: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.white,
    textAlign: 'center',
    marginTop: THEME.SPACING.sm,
    opacity: 0.9,
  },
});

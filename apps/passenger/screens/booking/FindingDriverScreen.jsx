import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Alert } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Button, LoadingOverlay } from '@sawari-sathi/shared-ui';
import { MapViewComponent } from '../../components/MapViewComponent';
import { useLocation } from '../../hooks/useLocation';
import { useSocket } from '../../hooks/useSocket';
import { fetchNearbyDrivers, clearRide } from '../../store/rideSlice';
import { ROUTES } from '../../constants/routes';
import { DRIVER_SEARCH_TIMEOUT_MS, THEME } from '../../constants/config';

export default function FindingDriverScreen({ navigation }) {
  const dispatch = useDispatch();
  const { pickup, nearbyDrivers, rideStatus, matchedDriver, isLoading } =
    useSelector((state) => state.ride);
  const { currentLocation } = useLocation();
  useSocket();
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const timeoutRef = useRef(null);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.4, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    ).start();
  }, [pulseAnim]);

  useEffect(() => {
    if (currentLocation) {
      dispatch(
        fetchNearbyDrivers({
          lat: currentLocation.lat,
          lng: currentLocation.lng,
        })
      );
    }
  }, [currentLocation, dispatch]);

  useEffect(() => {
    if (rideStatus === 'matched' || matchedDriver) {
      navigation.replace(ROUTES.DRIVER_MATCHED);
    }
  }, [rideStatus, matchedDriver, navigation]);

  useEffect(() => {
    timeoutRef.current = setTimeout(() => {
      if (rideStatus === 'searching') {
        Alert.alert(
          'No drivers available',
          'We could not find a driver nearby. Please try again.',
          [
            {
              text: 'Retry',
              onPress: () => navigation.goBack(),
            },
            {
              text: 'Cancel',
              style: 'cancel',
              onPress: () => {
                dispatch(clearRide());
                navigation.getParent()?.navigate(ROUTES.HOME);
              },
            },
          ]
        );
      }
    }, DRIVER_SEARCH_TIMEOUT_MS);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [rideStatus, navigation, dispatch]);

  return (
    <View style={styles.container}>
      <LoadingOverlay visible={isLoading} message="Searching for drivers..." />
      <MapViewComponent
        userLocation={currentLocation}
        pickup={pickup}
        drivers={nearbyDrivers}
        showUser
      />
      <View style={styles.overlay}>
        <Animated.View style={[styles.radar, { transform: [{ scale: pulseAnim }] }]} />
        <Text style={styles.title}>Finding your driver...</Text>
        <Text style={styles.subtitle}>Searching nearby riders</Text>
        <Button
          title="Cancel Search"
          variant="secondary"
          onPress={() => {
            dispatch(clearRide());
            navigation.getParent()?.navigate(ROUTES.HOME);
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: THEME.COLORS.surface,
    borderTopLeftRadius: THEME.BORDER_RADIUS.xl,
    borderTopRightRadius: THEME.BORDER_RADIUS.xl,
    padding: THEME.SPACING.lg,
    alignItems: 'center',
  },
  radar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 3,
    borderColor: THEME.COLORS.primary,
    marginBottom: THEME.SPACING.md,
  },
  title: {
    fontSize: THEME.FONTS.sizes.xl,
    fontWeight: '700',
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.xs,
  },
  subtitle: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.textSecondary,
    marginBottom: THEME.SPACING.lg,
  },
});

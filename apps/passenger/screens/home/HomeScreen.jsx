import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { BottomSheet } from '@sawari-sathi/shared-ui';
import { MapViewComponent } from '../../components/MapViewComponent';
import { SosButton } from '../../components/SosButton';
import { useLocation } from '../../hooks/useLocation';
import { useSocket } from '../../hooks/useSocket';
import { fetchNearbyDrivers, setRideType } from '../../store/rideSlice';
import { ROUTES } from '../../constants/routes';
import { THEME } from '../../constants/config';

const RIDE_TYPES = [
  { key: 'scooty', label: 'Scooty', emoji: '🛵' },
  { key: 'bike', label: 'Bike', emoji: '🏍️' },
  { key: 'electric', label: 'Electric', emoji: '⚡' },
];

export default function HomeScreen({ navigation }) {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { nearbyDrivers, recentDestinations = [], rideType } = useSelector(
    (state) => state.ride
  );
  const { currentLocation } = useLocation();
  useSocket();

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

  const handleWhereTo = () => {
    navigation.navigate(ROUTES.SET_PICKUP);
  };

  return (
    <View style={styles.container}>
      <MapViewComponent
        userLocation={currentLocation}
        userName={user?.name || 'You'}
        drivers={nearbyDrivers}
        showUser
      />

      <TouchableOpacity style={styles.bellBtn}>
        <Text style={styles.bellIcon}>🔔</Text>
      </TouchableOpacity>

      <SosButton style={styles.sosBtn} />

      <BottomSheet snapPoints={['28%', '45%']}>
        <View style={styles.sheetContent}>
          <Text style={styles.greeting}>
            Hello, {user?.name?.split(' ')[0] || 'there'}! 👋
          </Text>

          <TouchableOpacity style={styles.searchBox} onPress={handleWhereTo}>
            <Text style={styles.searchPlaceholder}>Where to?</Text>
          </TouchableOpacity>

          {recentDestinations.length > 0 && (
            <View style={styles.recentSection}>
              <Text style={styles.sectionTitle}>Recent</Text>
              {recentDestinations.slice(0, 3).map((dest, i) => (
                <TouchableOpacity
                  key={`${dest.lat}-${i}`}
                  style={styles.recentItem}
                  onPress={() => {
                    navigation.navigate(ROUTES.SET_PICKUP);
                  }}
                >
                  <Text style={styles.recentIcon}>📍</Text>
                  <Text style={styles.recentText} numberOfLines={1}>
                    {dest.address || `${dest.lat}, ${dest.lng}`}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <Text style={styles.sectionTitle}>Ride type</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {RIDE_TYPES.map((type) => (
              <TouchableOpacity
                key={type.key}
                style={[
                  styles.rideChip,
                  rideType === type.key && styles.rideChipActive,
                ]}
                onPress={() => dispatch(setRideType(type.key))}
              >
                <Text style={styles.rideEmoji}>{type.emoji}</Text>
                <Text
                  style={[
                    styles.rideLabel,
                    rideType === type.key && styles.rideLabelActive,
                  ]}
                >
                  {type.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  bellBtn: {
    position: 'absolute',
    top: 50,
    right: THEME.SPACING.md,
    width: 44,
    height: 44,
    borderRadius: THEME.BORDER_RADIUS.full,
    backgroundColor: THEME.COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: THEME.COLORS.black,
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  bellIcon: {
    fontSize: THEME.FONTS.sizes.xl,
  },
  sosBtn: {
    position: 'absolute',
    bottom: 220,
    right: THEME.SPACING.md,
  },
  sheetContent: {
    padding: THEME.SPACING.md,
  },
  greeting: {
    fontSize: THEME.FONTS.sizes.xl,
    fontWeight: '700',
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.md,
  },
  searchBox: {
    backgroundColor: THEME.COLORS.background,
    borderRadius: THEME.BORDER_RADIUS.md,
    padding: THEME.SPACING.md,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
    marginBottom: THEME.SPACING.md,
  },
  searchPlaceholder: {
    fontSize: THEME.FONTS.sizes.lg,
    color: THEME.COLORS.textSecondary,
  },
  recentSection: {
    marginBottom: THEME.SPACING.md,
  },
  sectionTitle: {
    fontSize: THEME.FONTS.sizes.md,
    fontWeight: '600',
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.sm,
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: THEME.SPACING.sm,
  },
  recentIcon: {
    marginRight: THEME.SPACING.sm,
  },
  recentText: {
    flex: 1,
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.text,
  },
  rideChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.COLORS.background,
    borderRadius: THEME.BORDER_RADIUS.full,
    paddingHorizontal: THEME.SPACING.md,
    paddingVertical: THEME.SPACING.sm,
    marginRight: THEME.SPACING.sm,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
  },
  rideChipActive: {
    backgroundColor: THEME.COLORS.primary,
    borderColor: THEME.COLORS.primary,
  },
  rideEmoji: {
    marginRight: THEME.SPACING.xs,
  },
  rideLabel: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.text,
    fontWeight: '600',
  },
  rideLabelActive: {
    color: THEME.COLORS.white,
  },
});

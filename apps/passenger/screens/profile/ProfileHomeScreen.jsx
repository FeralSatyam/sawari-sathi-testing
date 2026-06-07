import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useSelector } from 'react-redux';
import { Avatar, LoadingOverlay } from '@sawari-sathi/shared-ui';
import { useAuth } from '../../hooks/useAuth';
import { ROUTES } from '../../constants/routes';
import { THEME } from '../../constants/config';

const MENU_ITEMS = [
  { route: ROUTES.EDIT_PROFILE, label: 'Edit Profile', icon: '✏️' },
  { route: ROUTES.RIDE_HISTORY, label: 'Ride History', icon: '📋' },
  { route: ROUTES.MY_RATINGS, label: 'My Ratings', icon: '⭐' },
  { route: ROUTES.REWARDS, label: 'Rewards', icon: '🏆' },
  { route: ROUTES.REFERRAL, label: 'Refer & Earn', icon: '🎁' },
  { route: ROUTES.HELP_SUPPORT, label: 'Help & Support', icon: '❓' },
  { route: ROUTES.DISPUTE_REPORT, label: 'Report Issue', icon: '⚠️' },
];

export default function ProfileHomeScreen({ navigation }) {
  const { user, logout, fetchProfile, isLoading } = useAuth();
  const { rideHistory } = useSelector((state) => state.ride);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <LoadingOverlay visible={isLoading} />
      <View style={styles.header}>
        <Avatar name={user?.name || 'User'} size={72} uri={user?.profilePhoto} />
        <Text style={styles.name}>{user?.name || 'Passenger'}</Text>
        <Text style={styles.phone}>+977 {user?.phone}</Text>
        <Text style={styles.stats}>{rideHistory.length} recent rides</Text>
      </View>

      {MENU_ITEMS.map((item) => (
        <TouchableOpacity
          key={item.route}
          style={styles.menuItem}
          onPress={() => navigation.navigate(item.route)}
        >
          <Text style={styles.menuIcon}>{item.icon}</Text>
          <Text style={styles.menuLabel}>{item.label}</Text>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      ))}

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.COLORS.background,
  },
  content: {
    padding: THEME.SPACING.lg,
    paddingBottom: THEME.SPACING.xxl,
  },
  header: {
    alignItems: 'center',
    marginBottom: THEME.SPACING.xl,
  },
  name: {
    fontSize: THEME.FONTS.sizes.xxl,
    fontWeight: '700',
    color: THEME.COLORS.text,
    marginTop: THEME.SPACING.md,
  },
  phone: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.textSecondary,
    marginTop: THEME.SPACING.xs,
  },
  stats: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.primary,
    marginTop: THEME.SPACING.sm,
    fontWeight: '600',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.COLORS.surface,
    borderRadius: THEME.BORDER_RADIUS.md,
    padding: THEME.SPACING.md,
    marginBottom: THEME.SPACING.sm,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
  },
  menuIcon: {
    fontSize: 20,
    marginRight: THEME.SPACING.md,
  },
  menuLabel: {
    flex: 1,
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.text,
    fontWeight: '500',
  },
  chevron: {
    fontSize: THEME.FONTS.sizes.xl,
    color: THEME.COLORS.textSecondary,
  },
  logoutBtn: {
    marginTop: THEME.SPACING.lg,
    padding: THEME.SPACING.md,
    alignItems: 'center',
    borderRadius: THEME.BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: THEME.COLORS.danger,
  },
  logoutText: {
    color: THEME.COLORS.danger,
    fontSize: THEME.FONTS.sizes.lg,
    fontWeight: '600',
  },
});

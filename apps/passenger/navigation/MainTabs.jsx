import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text, StyleSheet } from 'react-native';
import { ROUTES } from '../constants/routes';
import { THEME } from '../constants/config';

import HomeScreen from '../screens/home/HomeScreen';
import SetPickupScreen from '../screens/home/SetPickupScreen';
import SetDestinationScreen from '../screens/home/SetDestinationScreen';
import FareEstimateScreen from '../screens/home/FareEstimateScreen';
import BookingStack from './BookingStack';

import PaymentSelectScreen from '../screens/payment/PaymentSelectScreen';
import EsewaPaymentScreen from '../screens/payment/EsewaPaymentScreen';
import KhaltiPaymentScreen from '../screens/payment/KhaltiPaymentScreen';
import PaymentSuccessScreen from '../screens/payment/PaymentSuccessScreen';
import TripReceiptScreen from '../screens/payment/TripReceiptScreen';

import SosScreen from '../screens/safety/SosScreen';
import DisputeReportScreen from '../screens/safety/DisputeReportScreen';

import ProfileHomeScreen from '../screens/profile/ProfileHomeScreen';
import EditProfileScreen from '../screens/profile/EditProfileScreen';
import RideHistoryScreen from '../screens/profile/RideHistoryScreen';
import MyRatingsScreen from '../screens/profile/MyRatingsScreen';
import RewardsScreen from '../screens/profile/RewardsScreen';
import ReferralScreen from '../screens/profile/ReferralScreen';
import HelpSupportScreen from '../screens/profile/HelpSupportScreen';

const Tab = createBottomTabNavigator();
const HomeStack = createNativeStackNavigator();
const ProfileStack = createNativeStackNavigator();

const stackScreenOptions = {
  headerStyle: { backgroundColor: THEME.COLORS.surface },
  headerTintColor: THEME.COLORS.text,
  contentStyle: { backgroundColor: THEME.COLORS.background },
};

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator screenOptions={stackScreenOptions}>
      <HomeStack.Screen
        name={ROUTES.HOME}
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <HomeStack.Screen
        name={ROUTES.SET_PICKUP}
        component={SetPickupScreen}
        options={{ title: 'Set Pickup' }}
      />
      <HomeStack.Screen
        name={ROUTES.SET_DESTINATION}
        component={SetDestinationScreen}
        options={{ title: 'Set Destination' }}
      />
      <HomeStack.Screen
        name={ROUTES.FARE_ESTIMATE}
        component={FareEstimateScreen}
        options={{ title: 'Fare Estimate' }}
      />
      <HomeStack.Screen
        name={ROUTES.BOOKING_STACK}
        component={BookingStack}
        options={{ headerShown: false }}
      />
      <HomeStack.Screen
        name={ROUTES.PAYMENT_SELECT}
        component={PaymentSelectScreen}
        options={{ title: 'Payment' }}
      />
      <HomeStack.Screen
        name={ROUTES.ESEWA_PAYMENT}
        component={EsewaPaymentScreen}
        options={{ title: 'eSewa Payment' }}
      />
      <HomeStack.Screen
        name={ROUTES.KHALTI_PAYMENT}
        component={KhaltiPaymentScreen}
        options={{ title: 'Khalti Payment' }}
      />
      <HomeStack.Screen
        name={ROUTES.PAYMENT_SUCCESS}
        component={PaymentSuccessScreen}
        options={{ headerShown: false }}
      />
      <HomeStack.Screen
        name={ROUTES.TRIP_RECEIPT}
        component={TripReceiptScreen}
        options={{ title: 'Trip Receipt' }}
      />
      <HomeStack.Screen
        name={ROUTES.SOS}
        component={SosScreen}
        options={{ title: 'Emergency SOS' }}
      />
      <HomeStack.Screen
        name={ROUTES.DISPUTE_REPORT}
        component={DisputeReportScreen}
        options={{ title: 'Report Issue' }}
      />
    </HomeStack.Navigator>
  );
}

function ProfileStackNavigator() {
  return (
    <ProfileStack.Navigator screenOptions={stackScreenOptions}>
      <ProfileStack.Screen
        name={ROUTES.PROFILE_HOME}
        component={ProfileHomeScreen}
        options={{ title: 'Profile' }}
      />
      <ProfileStack.Screen
        name={ROUTES.EDIT_PROFILE}
        component={EditProfileScreen}
        options={{ title: 'Edit Profile' }}
      />
      <ProfileStack.Screen
        name={ROUTES.RIDE_HISTORY}
        component={RideHistoryScreen}
        options={{ title: 'Ride History' }}
      />
      <ProfileStack.Screen
        name={ROUTES.MY_RATINGS}
        component={MyRatingsScreen}
        options={{ title: 'My Ratings' }}
      />
      <ProfileStack.Screen
        name={ROUTES.REWARDS}
        component={RewardsScreen}
        options={{ title: 'Rewards' }}
      />
      <ProfileStack.Screen
        name={ROUTES.REFERRAL}
        component={ReferralScreen}
        options={{ title: 'Refer & Earn' }}
      />
      <ProfileStack.Screen
        name={ROUTES.HELP_SUPPORT}
        component={HelpSupportScreen}
        options={{ title: 'Help & Support' }}
      />
      <ProfileStack.Screen
        name={ROUTES.DISPUTE_REPORT}
        component={DisputeReportScreen}
        options={{ title: 'Report Issue' }}
      />
    </ProfileStack.Navigator>
  );
}

function TabIcon({ label, focused }) {
  const icons = { Home: '🏠', Profile: '👤' };
  return (
    <Text style={[styles.tabIcon, focused && styles.tabIconFocused]}>
      {icons[label] || '•'}
    </Text>
  );
}

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: THEME.COLORS.primary,
        tabBarInactiveTintColor: THEME.COLORS.textSecondary,
        tabBarStyle: {
          backgroundColor: THEME.COLORS.surface,
          borderTopColor: THEME.COLORS.border,
        },
        tabBarIcon: ({ focused }) => (
          <TabIcon label={route.name} focused={focused} />
        ),
      })}
    >
      <Tab.Screen name="Home" component={HomeStackNavigator} />
      <Tab.Screen name="Profile" component={ProfileStackNavigator} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabIcon: {
    fontSize: THEME.FONTS.sizes.xl,
    opacity: 0.6,
  },
  tabIconFocused: {
    opacity: 1,
  },
});

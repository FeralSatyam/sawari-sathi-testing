import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text, StyleSheet } from 'react-native';
import { ROUTES } from '../constants/routes';
import { THEME } from '../constants/config';

import DriverHomeScreen from '../screens/home/DriverHomeScreen';
import EarningsHomeScreen from '../screens/earnings/EarningsHomeScreen';
import RewardsDashboardScreen from '../screens/rewards/RewardsDashboardScreen';
import TripStack from './TripStack';

const Tab = createBottomTabNavigator();
const HomeStack = createNativeStackNavigator();

const stackScreenOptions = {
  headerStyle: { backgroundColor: THEME.COLORS.surface },
  headerTintColor: THEME.COLORS.text,
  contentStyle: { backgroundColor: THEME.COLORS.background },
};

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator screenOptions={stackScreenOptions}>
      <HomeStack.Screen
        name={ROUTES.DRIVER_HOME}
        component={DriverHomeScreen}
        options={{ headerShown: false }}
      />
      <HomeStack.Screen
        name={ROUTES.TRIP_STACK}
        component={TripStack}
        options={{ headerShown: false }}
      />
    </HomeStack.Navigator>
  );
}

function TabIcon({ label, focused }) {
  const icons = { Drive: '🏍️', Earnings: '💰', Rewards: '🏆' };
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
        tabBarActiveTintColor: THEME.COLORS.secondary,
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
      <Tab.Screen name="Drive" component={HomeStackNavigator} />
      <Tab.Screen name="Earnings" component={EarningsHomeScreen} />
      <Tab.Screen name="Rewards" component={RewardsDashboardScreen} />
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

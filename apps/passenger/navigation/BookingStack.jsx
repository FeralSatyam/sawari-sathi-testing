import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ROUTES } from '../constants/routes';
import { THEME } from '../constants/config';

import RequestRideScreen from '../screens/booking/RequestRideScreen';
import FindingDriverScreen from '../screens/booking/FindingDriverScreen';
import DriverMatchedScreen from '../screens/booking/DriverMatchedScreen';
import LiveTrackingScreen from '../screens/booking/LiveTrackingScreen';
import DriverArrivingScreen from '../screens/booking/DriverArrivingScreen';
import ActiveRideScreen from '../screens/booking/ActiveRideScreen';
import RideTypeSelectScreen from '../screens/booking/RideTypeSelectScreen';

const Stack = createNativeStackNavigator();

export default function BookingStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: THEME.COLORS.surface },
        headerTintColor: THEME.COLORS.text,
        contentStyle: { backgroundColor: THEME.COLORS.background },
      }}
    >
      <Stack.Screen
        name={ROUTES.RIDE_TYPE_SELECT}
        component={RideTypeSelectScreen}
        options={{ title: 'Choose Ride Type' }}
      />
      <Stack.Screen
        name={ROUTES.REQUEST_RIDE}
        component={RequestRideScreen}
        options={{ title: 'Confirm Booking' }}
      />
      <Stack.Screen
        name={ROUTES.FINDING_DRIVER}
        component={FindingDriverScreen}
        options={{ title: 'Finding Driver', headerBackVisible: false }}
      />
      <Stack.Screen
        name={ROUTES.DRIVER_MATCHED}
        component={DriverMatchedScreen}
        options={{ title: 'Driver Matched', headerBackVisible: false }}
      />
      <Stack.Screen
        name={ROUTES.LIVE_TRACKING}
        component={LiveTrackingScreen}
        options={{ title: 'Live Tracking', headerBackVisible: false }}
      />
      <Stack.Screen
        name={ROUTES.DRIVER_ARRIVING}
        component={DriverArrivingScreen}
        options={{ title: 'Driver Arriving', headerBackVisible: false }}
      />
      <Stack.Screen
        name={ROUTES.ACTIVE_RIDE}
        component={ActiveRideScreen}
        options={{ title: 'Active Ride', headerBackVisible: false }}
      />
    </Stack.Navigator>
  );
}

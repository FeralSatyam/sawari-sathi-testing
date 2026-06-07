import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ROUTES } from '../constants/routes';
import { THEME } from '../constants/config';

import NavigateToPickupScreen from '../screens/trip/NavigateToPickupScreen';
import OtpVerifyDriverScreen from '../screens/trip/OtpVerifyDriverScreen';
import ActiveTripScreen from '../screens/trip/ActiveTripScreen';

const Stack = createNativeStackNavigator();

export default function TripStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: THEME.COLORS.background },
      }}
    >
      <Stack.Screen
        name={ROUTES.NAVIGATE_TO_PICKUP}
        component={NavigateToPickupScreen}
      />
      <Stack.Screen
        name={ROUTES.OTP_VERIFY_DRIVER}
        component={OtpVerifyDriverScreen}
      />
      <Stack.Screen name={ROUTES.ACTIVE_TRIP} component={ActiveTripScreen} />
    </Stack.Navigator>
  );
}

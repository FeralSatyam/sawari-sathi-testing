import React from 'react';
import { useSelector } from 'react-redux';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { THEME } from '../constants/config';
import { ROUTES } from '../constants/routes';
import AuthStack from './AuthStack';
import MainTabs from './MainTabs';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const needsProfileSetup =
    isAuthenticated && (!user?.name || user.name.length < 2);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
        <Stack.Screen name="Auth" component={AuthStack} />
      ) : needsProfileSetup ? (
        <Stack.Screen name="Auth" component={AuthStack} />
      ) : (
        <Stack.Screen name={ROUTES.MAIN_TABS} component={MainTabs} />
      )}
    </Stack.Navigator>
  );
}

export { navigationRef } from './navigationRef';

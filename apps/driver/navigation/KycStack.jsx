import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ROUTES } from '../constants/routes';
import { THEME } from '../constants/config';

import KycHomeScreen from '../screens/kyc/KycHomeScreen';
import NidUploadScreen from '../screens/kyc/NidUploadScreen';
import LicenceUploadScreen from '../screens/kyc/LicenceUploadScreen';
import VehicleDetailsScreen from '../screens/kyc/VehicleDetailsScreen';
import BluebookUploadScreen from '../screens/kyc/BluebookUploadScreen';
import VehiclePhotoScreen from '../screens/kyc/VehiclePhotoScreen';
import KycPendingScreen from '../screens/kyc/KycPendingScreen';

const Stack = createNativeStackNavigator();

const screenOptions = {
  headerStyle: { backgroundColor: THEME.COLORS.surface },
  headerTintColor: THEME.COLORS.text,
  contentStyle: { backgroundColor: THEME.COLORS.background },
};

export default function KycStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name={ROUTES.KYC_HOME}
        component={KycHomeScreen}
        options={{ title: 'Driver Verification' }}
      />
      <Stack.Screen
        name={ROUTES.NID_UPLOAD}
        component={NidUploadScreen}
        options={{ title: 'Upload NID' }}
      />
      <Stack.Screen
        name={ROUTES.LICENCE_UPLOAD}
        component={LicenceUploadScreen}
        options={{ title: 'Upload Licence' }}
      />
      <Stack.Screen
        name={ROUTES.VEHICLE_DETAILS}
        component={VehicleDetailsScreen}
        options={{ title: 'Vehicle Details' }}
      />
      <Stack.Screen
        name={ROUTES.BLUEBOOK_UPLOAD}
        component={BluebookUploadScreen}
        options={{ title: 'Upload Bluebook' }}
      />
      <Stack.Screen
        name={ROUTES.VEHICLE_PHOTO}
        component={VehiclePhotoScreen}
        options={{ title: 'Vehicle Photo' }}
      />
      <Stack.Screen
        name={ROUTES.KYC_PENDING}
        component={KycPendingScreen}
        options={{ title: 'Verification Status', headerBackVisible: false }}
      />
    </Stack.Navigator>
  );
}

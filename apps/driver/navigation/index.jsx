import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoadingOverlay } from '@sawari-sathi/shared-ui';
import { ROUTES } from '../constants/routes';
import AuthStack from './AuthStack';
import KycStack from './KycStack';
import MainTabs from './MainTabs';
import * as kycService from '../services/kycService';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [kycStatus, setKycStatus] = useState(null);
  const [checkingKyc, setCheckingKyc] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setKycStatus(null);
      return;
    }

    let mounted = true;

    async function checkKyc() {
      setCheckingKyc(true);
      try {
        const data = await kycService.getKycStatus();
        if (mounted) setKycStatus(data.kycStatus ?? 'pending');
      } catch {
        if (mounted) setKycStatus('pending');
      } finally {
        if (mounted) setCheckingKyc(false);
      }
    }

    checkKyc();
    return () => {
      mounted = false;
    };
  }, [isAuthenticated]);

  if (isAuthenticated && checkingKyc) {
    return <LoadingOverlay visible />;
  }

  const kycApproved = kycStatus === 'approved';

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
        <Stack.Screen name="Auth" component={AuthStack} />
      ) : !kycApproved ? (
        <Stack.Screen name={ROUTES.KYC_STACK} component={KycStack} />
      ) : (
        <Stack.Screen name={ROUTES.MAIN_TABS} component={MainTabs} />
      )}
    </Stack.Navigator>
  );
}

export { navigationRef } from './navigationRef';

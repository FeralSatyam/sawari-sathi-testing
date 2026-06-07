import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import { LoadingOverlay } from '@sawari-sathi/shared-ui';
import { useSelector } from 'react-redux';
import * as paymentService from '../../services/paymentService';
import { ROUTES } from '../../constants/routes';
import { THEME } from '../../constants/config';

export default function KhaltiPaymentScreen({ navigation }) {
  const { currentRide } = useSelector((state) => state.ride);
  const [paymentUrl, setPaymentUrl] = useState(null);
  const [pidx, setPidx] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function init() {
      if (!currentRide?._id) return;
      try {
        const data = await paymentService.initiateKhalti(currentRide._id);
        setPaymentUrl(data.payment_url);
        setPidx(data.pidx);
      } catch {
        navigation.goBack();
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [currentRide, navigation]);

  const handleNavigation = async (navState) => {
    const { url } = navState;
    if (url.includes('success') || url.includes('pidx')) {
      setLoading(true);
      try {
        const match = url.match(/pidx=([^&]+)/);
        const verifyPidx = match?.[1] || pidx;
        await paymentService.verifyKhalti(verifyPidx);
        navigation.replace(ROUTES.PAYMENT_SUCCESS, { method: 'khalti' });
      } catch {
        navigation.goBack();
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <View style={styles.container}>
      <LoadingOverlay visible={loading} message="Opening Khalti..." />
      {paymentUrl && (
        <WebView
          source={{ uri: paymentUrl }}
          onNavigationStateChange={handleNavigation}
          style={styles.webview}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.COLORS.background,
  },
  webview: {
    flex: 1,
  },
});

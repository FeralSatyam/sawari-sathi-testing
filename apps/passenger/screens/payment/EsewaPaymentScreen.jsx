import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import { LoadingOverlay } from '@sawari-sathi/shared-ui';
import { useSelector } from 'react-redux';
import * as paymentService from '../../services/paymentService';
import { ROUTES } from '../../constants/routes';
import { THEME } from '../../constants/config';

const ESEWA_URL = 'https://esewa.com.np/epay/main';

export default function EsewaPaymentScreen({ navigation }) {
  const { currentRide } = useSelector((state) => state.ride);
  const [params, setParams] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function init() {
      if (!currentRide?._id) return;
      try {
        const data = await paymentService.initiateEsewa(currentRide._id);
        setParams(data);
      } catch {
        navigation.goBack();
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [currentRide, navigation]);

  const formHtml = params
    ? `<html><body onload="document.forms[0].submit()">
        <form method="POST" action="${ESEWA_URL}">
          <input type="hidden" name="amt" value="${params.amt}" />
          <input type="hidden" name="scd" value="${params.scd}" />
          <input type="hidden" name="pid" value="${params.pid}" />
          <input type="hidden" name="su" value="${params.su}" />
          <input type="hidden" name="fu" value="${params.fu}" />
        </form>
      </body></html>`
    : null;

  const handleNavigation = async (navState) => {
    const { url } = navState;
    if (url.includes('success') || url.includes('su')) {
      setLoading(true);
      try {
        await paymentService.verifyEsewa({
          amt: params?.amt,
          pid: params?.pid,
          refId: 'esewa-ref',
        });
        navigation.replace(ROUTES.PAYMENT_SUCCESS, { method: 'esewa' });
      } catch {
        navigation.goBack();
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <View style={styles.container}>
      <LoadingOverlay visible={loading} message="Processing payment..." />
      {formHtml && (
        <WebView
          source={{ html: formHtml }}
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

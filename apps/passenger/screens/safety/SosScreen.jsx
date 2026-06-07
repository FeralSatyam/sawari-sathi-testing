import React, { useState } from 'react';
import { View, Text, StyleSheet, Linking, Alert } from 'react-native';
import { useSelector } from 'react-redux';
import { Button, LoadingOverlay } from '@sawari-sathi/shared-ui';
import api from '../../services/api';
import { API_ENDPOINTS } from '../../constants/api';
import { useLocation } from '../../hooks/useLocation';
import { THEME } from '../../constants/config';

export default function SosScreen() {
  const { currentRide } = useSelector((state) => state.ride);
  const { user } = useSelector((state) => state.auth);
  const { currentLocation } = useLocation();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSos = async () => {
    if (!currentLocation) {
      Alert.alert('Location unavailable', 'Enable location to send SOS.');
      return;
    }

    setLoading(true);
    try {
      await api.post(API_ENDPOINTS.SAFETY.SOS, {
        tripId: currentRide?._id,
        lat: currentLocation.lat,
        lng: currentLocation.lng,
      });
      setSent(true);

      const emergency = user?.emergencyContact;
      if (emergency?.phone) {
        const message = encodeURIComponent(
          `SOS! I need help. Location: ${currentLocation.lat},${currentLocation.lng}`
        );
        Linking.openURL(`sms:${emergency.phone}?body=${message}`);
      }

      Alert.alert(
        'SOS Sent',
        'Emergency services notified. Nepal Police: 100',
        [
          { text: 'Call 100', onPress: () => Linking.openURL('tel:100') },
          { text: 'OK' },
        ]
      );
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <LoadingOverlay visible={loading} message="Sending SOS..." />
      <Text style={styles.warning}>Emergency</Text>
      <Text style={styles.subtitle}>
        Press the button below to alert emergency contacts and Sawari Sathi support.
      </Text>

      <View style={styles.buttonWrap}>
        <Button
          title="SOS"
          variant="danger"
          onPress={handleSos}
          loading={loading}
          style={styles.sosBtn}
        />
      </View>

      {sent && (
        <Text style={styles.confirm}>
          SOS alert sent. Help is on the way. Call Nepal Police at 100 if needed.
        </Text>
      )}

      <Text style={styles.police}>Nepal Police: 100</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.COLORS.background,
    padding: THEME.SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  warning: {
    fontSize: THEME.FONTS.sizes.hero,
    fontWeight: '800',
    color: THEME.COLORS.danger,
    marginBottom: THEME.SPACING.md,
  },
  subtitle: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: THEME.SPACING.xl,
    lineHeight: 22,
  },
  buttonWrap: {
    marginVertical: THEME.SPACING.xl,
  },
  sosBtn: {
    width: 160,
    height: 160,
    borderRadius: 80,
    paddingVertical: 0,
  },
  confirm: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.success,
    textAlign: 'center',
    marginTop: THEME.SPACING.lg,
    fontWeight: '600',
  },
  police: {
    fontSize: THEME.FONTS.sizes.lg,
    color: THEME.COLORS.text,
    marginTop: THEME.SPACING.xl,
    fontWeight: '700',
  },
});

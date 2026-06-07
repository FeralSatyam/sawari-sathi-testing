import React, { useState } from 'react';
import { TouchableOpacity, Text, StyleSheet, Alert } from 'react-native';
import { LoadingOverlay } from '@sawari-sathi/shared-ui';
import api, { unwrapResponse } from '../services/api';
import { API_ENDPOINTS } from '../constants/api';
import { THEME } from '../constants/config';

export function SosButton({ style, tripId }) {
  const [loading, setLoading] = useState(false);

  const handleSos = () => {
    Alert.alert(
      'Emergency SOS',
      'This will alert Sawari Sathi support and share your live location. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send SOS',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              await api.post(API_ENDPOINTS.SAFETY.SOS, { tripId });
              Alert.alert('SOS Sent', 'Help is on the way. Stay safe.');
            } catch (err) {
              Alert.alert('Error', err.message || 'Failed to send SOS');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <>
      <LoadingOverlay visible={loading} />
      <TouchableOpacity
        style={[styles.button, style]}
        onPress={handleSos}
        activeOpacity={0.85}
      >
        <Text style={styles.text}>SOS</Text>
      </TouchableOpacity>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 56,
    height: 56,
    borderRadius: THEME.BORDER_RADIUS.full,
    backgroundColor: THEME.COLORS.danger,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: THEME.COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 6,
  },
  text: {
    color: THEME.COLORS.white,
    fontWeight: '800',
    fontSize: THEME.FONTS.sizes.md,
    letterSpacing: 1,
  },
});

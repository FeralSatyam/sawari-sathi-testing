import React from 'react';
import { View, ActivityIndicator, StyleSheet, Modal } from 'react-native';
import { THEME } from '@sawari-sathi/shared-utils';

/**
 * @param {Object} props
 * @param {boolean} props.visible
 */
export function LoadingOverlay({ visible }) {
  if (!visible) return null;
  return (
    <Modal transparent animationType="fade" visible={visible}>
      <View style={styles.overlay}>
        <ActivityIndicator size="large" color={THEME.COLORS.primary} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: THEME.COLORS.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

import React, { useRef } from 'react';
import { View, StyleSheet, Animated, PanResponder, Dimensions } from 'react-native';
import { THEME } from '@sawari-sathi/shared-utils';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

/**
 * @param {Object} props
 * @param {React.ReactNode} props.children
 * @param {number[]} [props.snapPoints] - fractions of screen height (0-1)
 */
export function BottomSheet({ children, snapPoints = [0.35, 0.6] }) {
  const maxSnap = Math.max(...snapPoints) * SCREEN_HEIGHT;
  const minSnap = Math.min(...snapPoints) * SCREEN_HEIGHT;
  const translateY = useRef(new Animated.Value(SCREEN_HEIGHT - minSnap)).current;

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 5,
      onPanResponderMove: (_, g) => {
        const base = SCREEN_HEIGHT - minSnap;
        const newY = Math.max(SCREEN_HEIGHT - maxSnap, Math.min(SCREEN_HEIGHT - minSnap * 0.5, base + g.dy));
        translateY.setValue(newY);
      },
      onPanResponderRelease: (_, g) => {
        const shouldExpand = g.dy < -30 || g.vy < -0.5;
        const target = shouldExpand ? SCREEN_HEIGHT - maxSnap : SCREEN_HEIGHT - minSnap;
        Animated.spring(translateY, { toValue: target, useNativeDriver: true }).start();
      },
    })
  ).current;

  return (
    <Animated.View
      style={[styles.sheet, { transform: [{ translateY }] }]}
      {...panResponder.panHandlers}
    >
      <View style={styles.handle} />
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: SCREEN_HEIGHT,
    backgroundColor: THEME.COLORS.surface,
    borderTopLeftRadius: THEME.BORDER_RADIUS.xl,
    borderTopRightRadius: THEME.BORDER_RADIUS.xl,
    paddingHorizontal: THEME.SPACING.md,
    paddingTop: THEME.SPACING.sm,
    shadowColor: THEME.COLORS.black,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: THEME.COLORS.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: THEME.SPACING.md,
  },
});

import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { MARKER_COLORS, THEME } from '@sawari-sathi/shared-utils';

/**
 * @param {Object} props
 * @param {'passenger'|'driver'} props.type
 * @param {string} props.name
 * @param {number} [props.rating]
 * @param {string} [props.emoji]
 */
export function BitmojiMarker({ type = 'passenger', name, rating, emoji = '🧑' }) {
  const colors = MARKER_COLORS[type];
  const bob = useSharedValue(0);
  const pulseOpacity = useSharedValue(1);
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    bob.value = withRepeat(
      withTiming(-4, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
    pulseOpacity.value = withRepeat(
      withTiming(0, { duration: 2000, easing: Easing.out(Easing.ease) }),
      -1,
      false
    );
    pulseScale.value = withRepeat(
      withTiming(2.2, { duration: 2000, easing: Easing.out(Easing.ease) }),
      -1,
      false
    );
  }, [bob, pulseOpacity, pulseScale]);

  const bobStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bob.value }],
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulseOpacity.value,
    transform: [{ scale: pulseScale.value }],
  }));

  return (
    <Animated.View style={[styles.container, bobStyle]}>
      <Animated.View
        style={[
          styles.pulseRing,
          { borderColor: colors.primary },
          pulseStyle,
        ]}
      />
      <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
        <Text style={styles.emoji}>{emoji}</Text>
        {type === 'driver' && rating != null && (
          <View style={styles.ratingBadge}>
            <Text style={styles.ratingText}>★ {rating.toFixed(1)}</Text>
          </View>
        )}
      </View>
      <View style={[styles.spike, { borderTopColor: colors.primary }]} />
      <View style={[styles.nameBadge, { backgroundColor: colors.secondary }]}>
        <Text style={styles.nameText} numberOfLines={1}>{name}</Text>
      </View>
    </Animated.View>
  );
}

const AVATAR_SIZE = 44;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    width: 100,
  },
  pulseRing: {
    position: 'absolute',
    top: 0,
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: 14,
    borderWidth: 2,
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: THEME.COLORS.white,
  },
  emoji: {
    fontSize: 22,
  },
  ratingBadge: {
    position: 'absolute',
    top: -6,
    right: -10,
    backgroundColor: THEME.COLORS.warning,
    borderRadius: THEME.BORDER_RADIUS.full,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  ratingText: {
    fontSize: THEME.FONTS.sizes.xs,
    fontWeight: '700',
    color: THEME.COLORS.black,
  },
  spike: {
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -2,
  },
  nameBadge: {
    marginTop: 2,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: THEME.BORDER_RADIUS.full,
    maxWidth: 90,
  },
  nameText: {
    fontSize: THEME.FONTS.sizes.xs,
    color: THEME.COLORS.white,
    fontWeight: '600',
    textAlign: 'center',
  },
});

import React, { useRef, useState } from 'react';
import { View, TextInput, StyleSheet, Animated } from 'react-native';
import { THEME } from '@sawari-sathi/shared-utils';

/**
 * @param {Object} props
 * @param {number} [props.length]
 * @param {(otp: string) => void} props.onComplete
 * @param {boolean} [props.hasError]
 */
export function OtpInput({ length = 6, onComplete, hasError = false }) {
  const [digits, setDigits] = useState(Array(length).fill(''));
  const inputs = useRef([]);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const triggerShake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
  };

  React.useEffect(() => {
    if (hasError) triggerShake();
  }, [hasError]);

  const updateDigits = (newDigits) => {
    setDigits(newDigits);
    const otp = newDigits.join('');
    if (otp.length === length) {
      onComplete(otp);
    }
  };

  const handleChange = (text, index) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, length).split('');
      const newDigits = [...digits];
      pasted.forEach((d, i) => {
        if (index + i < length) newDigits[index + i] = d;
      });
      updateDigits(newDigits);
      const nextIndex = Math.min(index + pasted.length, length - 1);
      inputs.current[nextIndex]?.focus();
      return;
    }
    const newDigits = [...digits];
    newDigits[index] = cleaned;
    updateDigits(newDigits);
    if (cleaned && index < length - 1) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !digits[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  return (
    <Animated.View style={[styles.row, { transform: [{ translateX: shakeAnim }] }]}>
      {digits.map((digit, index) => (
        <TextInput
          key={index}
          ref={(ref) => { inputs.current[index] = ref; }}
          style={[styles.box, hasError && styles.boxError, digit ? styles.boxFilled : null]}
          value={digit}
          onChangeText={(text) => handleChange(text, index)}
          onKeyPress={(e) => handleKeyPress(e, index)}
          keyboardType="number-pad"
          maxLength={length}
          selectTextOnFocus
        />
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: THEME.SPACING.sm,
  },
  box: {
    flex: 1,
    height: 52,
    borderWidth: 1.5,
    borderColor: THEME.COLORS.border,
    borderRadius: THEME.BORDER_RADIUS.md,
    textAlign: 'center',
    fontSize: THEME.FONTS.sizes.xl,
    fontWeight: '700',
    color: THEME.COLORS.text,
    backgroundColor: THEME.COLORS.surface,
  },
  boxFilled: {
    borderColor: THEME.COLORS.primary,
  },
  boxError: {
    borderColor: THEME.COLORS.error,
  },
});

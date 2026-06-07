import React from 'react';
import { View, Text, StyleSheet, ScrollView, Linking, TouchableOpacity } from 'react-native';
import { THEME } from '../../constants/config';

const FAQ_ITEMS = [
  {
    q: 'How do I book a ride?',
    a: 'Open the Home tab, tap "Where to?", set pickup and destination, then confirm your booking.',
  },
  {
    q: 'What payment methods are accepted?',
    a: 'We accept eSewa, Khalti, and cash payments.',
  },
  {
    q: 'How does the boarding OTP work?',
    a: 'Show the 6-digit OTP on your screen to the driver when they arrive. They will verify it to start the trip.',
  },
  {
    q: 'How do I use SOS?',
    a: 'Tap the red SOS button during any ride. Your location and emergency contacts will be notified.',
  },
];

export default function HelpSupportScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Help & Support</Text>

      {FAQ_ITEMS.map((item, i) => (
        <View key={i} style={styles.faqCard}>
          <Text style={styles.question}>{item.q}</Text>
          <Text style={styles.answer}>{item.a}</Text>
        </View>
      ))}

      <Text style={styles.contactTitle}>Contact us</Text>
      <TouchableOpacity onPress={() => Linking.openURL('tel:+9779800000000')}>
        <Text style={styles.contactLink}>📞 +977 980-000-0000</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => Linking.openURL('mailto:support@sawarisathi.com')}>
        <Text style={styles.contactLink}>✉️ support@sawarisathi.com</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.COLORS.background,
  },
  content: {
    padding: THEME.SPACING.lg,
    paddingBottom: THEME.SPACING.xxl,
  },
  title: {
    fontSize: THEME.FONTS.sizes.xxl,
    fontWeight: '700',
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.lg,
  },
  faqCard: {
    backgroundColor: THEME.COLORS.surface,
    borderRadius: THEME.BORDER_RADIUS.md,
    padding: THEME.SPACING.md,
    marginBottom: THEME.SPACING.sm,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
  },
  question: {
    fontSize: THEME.FONTS.sizes.md,
    fontWeight: '600',
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.xs,
  },
  answer: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.textSecondary,
    lineHeight: 20,
  },
  contactTitle: {
    fontSize: THEME.FONTS.sizes.lg,
    fontWeight: '600',
    color: THEME.COLORS.text,
    marginTop: THEME.SPACING.lg,
    marginBottom: THEME.SPACING.md,
  },
  contactLink: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.primary,
    marginBottom: THEME.SPACING.sm,
    fontWeight: '500',
  },
});

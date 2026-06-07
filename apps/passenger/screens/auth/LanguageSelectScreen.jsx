import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useAuth } from '../../hooks/useAuth';
import { ROUTES } from '../../constants/routes';
import { THEME } from '../../constants/config';
import { LoadingOverlay } from '@sawari-sathi/shared-ui';

const LANGUAGES = [
  { code: 'ne', label: 'नेपाली', subtitle: 'Nepali' },
  { code: 'en', label: 'English', subtitle: 'English' },
];

export default function LanguageSelectScreen({ navigation }) {
  const { setLanguage, isLoading } = useAuth();
  const [selecting, setSelecting] = useState(false);

  const handleSelect = async (code) => {
    setSelecting(true);
    await setLanguage(code);
    setSelecting(false);
    navigation.navigate(ROUTES.PHONE_ENTRY);
  };

  return (
    <View style={styles.container}>
      <LoadingOverlay visible={isLoading || selecting} />
      <Text style={styles.title}>Choose Language</Text>
      <Text style={styles.subtitle}>भाषा छान्नुहोस्</Text>

      {LANGUAGES.map((lang) => (
        <TouchableOpacity
          key={lang.code}
          style={styles.card}
          onPress={() => handleSelect(lang.code)}
          activeOpacity={0.8}
        >
          <Text style={styles.langLabel}>{lang.label}</Text>
          <Text style={styles.langSub}>{lang.subtitle}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.COLORS.background,
    padding: THEME.SPACING.lg,
    justifyContent: 'center',
  },
  title: {
    fontSize: THEME.FONTS.sizes.xxl,
    fontWeight: '700',
    color: THEME.COLORS.text,
    textAlign: 'center',
    marginBottom: THEME.SPACING.xs,
  },
  subtitle: {
    fontSize: THEME.FONTS.sizes.lg,
    color: THEME.COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: THEME.SPACING.xl,
  },
  card: {
    backgroundColor: THEME.COLORS.surface,
    borderRadius: THEME.BORDER_RADIUS.lg,
    padding: THEME.SPACING.lg,
    marginBottom: THEME.SPACING.md,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
  },
  langLabel: {
    fontSize: THEME.FONTS.sizes.xl,
    fontWeight: '700',
    color: THEME.COLORS.text,
  },
  langSub: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.textSecondary,
    marginTop: THEME.SPACING.xs,
  },
});

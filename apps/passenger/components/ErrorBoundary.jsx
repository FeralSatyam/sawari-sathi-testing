import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { THEME } from '../constants/config';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('App crash:', error, info?.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <View style={styles.container}>
          <Text style={styles.title}>App Error</Text>
          <Text style={styles.message}>
            {this.state.error?.message || String(this.state.error)}
          </Text>
          <ScrollView style={styles.stackBox}>
            <Text style={styles.stack}>{this.state.error?.stack}</Text>
          </ScrollView>
          <TouchableOpacity
            style={styles.button}
            onPress={() => this.setState({ error: null })}
          >
            <Text style={styles.buttonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return this.props.children;
  }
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
    color: THEME.COLORS.error,
    marginBottom: THEME.SPACING.md,
  },
  message: {
    fontSize: THEME.FONTS.sizes.lg,
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.md,
  },
  stackBox: {
    maxHeight: 200,
    backgroundColor: THEME.COLORS.surface,
    borderRadius: THEME.BORDER_RADIUS.md,
    padding: THEME.SPACING.sm,
    marginBottom: THEME.SPACING.lg,
  },
  stack: {
    fontSize: THEME.FONTS.sizes.xs,
    color: THEME.COLORS.textSecondary,
    fontFamily: 'monospace',
  },
  button: {
    backgroundColor: THEME.COLORS.primary,
    padding: THEME.SPACING.md,
    borderRadius: THEME.BORDER_RADIUS.md,
    alignItems: 'center',
  },
  buttonText: {
    color: THEME.COLORS.white,
    fontWeight: '600',
    fontSize: THEME.FONTS.sizes.lg,
  },
});

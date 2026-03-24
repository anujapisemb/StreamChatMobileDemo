/**
 * ThemedView
 *
 * A View wrapper that automatically applies the correct background
 * and border colors from the active theme.
 */
import React from 'react';
import { View, ViewStyle, StyleSheet } from 'react-native';

import { useThemeColors } from '@/hooks/useThemeColors';

type ThemedViewVariant = 'background' | 'surface';

interface ThemedViewProps {
  children?: React.ReactNode;
  variant?: ThemedViewVariant;
  style?: ViewStyle;
}

export function ThemedView({
  children,
  variant = 'background',
  style,
}: ThemedViewProps): React.ReactElement {
  const { colors } = useThemeColors();

  const backgroundColor =
    variant === 'surface' ? colors.surface : colors.background;

  return (
    <View style={[styles.base, { backgroundColor }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flex: 1,
  },
});

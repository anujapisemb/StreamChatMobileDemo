/**
 * Button
 *
 * A reusable, themed button with primary and secondary variants.
 * Uses Pressable for native-feel pressed states.
 */
import React, { useMemo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, TextStyle, ViewStyle } from 'react-native';
import { Radius } from '@/constants/Radius';
import { Spacing } from '@/constants/Spacing';
import { Typography } from '@/constants/Typography';
import { useThemeColors } from '@/hooks/useThemeColors';
import { ThemedText } from './ThemedText';

type ButtonVariant = 'primary' | 'secondary' | 'danger';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
}: ButtonProps): React.ReactElement {
  const { colors } = useThemeColors();

  const backgroundColors: Record<ButtonVariant, string> = {
    primary: colors.primary,
    secondary: colors.secondary,
    danger: colors.danger,
  };

  const textColors: Record<ButtonVariant, string> = {
    primary: colors.primaryForeground,
    secondary: colors.secondaryForeground,
    danger: '#FFFFFF',
  };

  const dynamicStyles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          backgroundColor: backgroundColors[variant],
        },
        text: {
          color: textColors[variant],
        },
        pressedOrDisabled: {
          opacity: 0.7,
        },
      }),
    [backgroundColors, textColors, variant],
  );

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        dynamicStyles.container,
        (pressed || disabled) && dynamicStyles.pressedOrDisabled,
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      {loading ? (
        <ActivityIndicator color={textColors[variant]} />
      ) : (
        <ThemedText
          variant="label"
          style={[styles.label, dynamicStyles.text]}
        >
          {title}
        </ThemedText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: Spacing.sm + 4,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  } as ViewStyle,
  label: {
    fontSize: Typography.fontSize.md,
    fontFamily: Typography.fontFamily.semiBold,
    textAlign: 'center', // long/large-font labels wrap centered instead of truncating
  } as TextStyle,
});

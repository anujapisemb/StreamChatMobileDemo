/**
 * ThemedText
 *
 * A text component that automatically applies the correct color from the
 * active theme. Accepts a `variant` prop for typography hierarchy.
 */
import React, { useMemo } from 'react';
import { AccessibilityRole, StyleProp, StyleSheet, Text, TextProps, TextStyle } from 'react-native';
import { MAX_FONT_SIZE_MULTIPLIER, Typography } from '@/constants/Typography';
import { useThemeColors } from '@/hooks/useThemeColors';

type TextVariant = 'title' | 'subtitle' | 'body' | 'caption' | 'label';

interface ThemedTextProps {
  children: React.ReactNode;
  variant?: TextVariant;
  style?: StyleProp<TextStyle>;
  muted?: boolean;
  numberOfLines?: number;
  /** `'header'` for a screen, sheet or dialog title, so screen readers can jump between headings. */
  accessibilityRole?: AccessibilityRole;
  /** Android: announce the text when it changes, e.g. a validation error. */
  accessibilityLiveRegion?: TextProps['accessibilityLiveRegion'];
}

export function ThemedText({
  children,
  variant = 'body',
  style,
  muted = false,
  numberOfLines,
  accessibilityRole,
  accessibilityLiveRegion,
}: ThemedTextProps): React.ReactElement {
  const { colors } = useThemeColors();

  const dynamicStyles = useMemo(
    () =>
      StyleSheet.create({
        text: {
          color: muted ? colors.textMuted : colors.text,
        },
      }),
    [colors, muted],
  );

  return (
    <Text
      numberOfLines={numberOfLines}
      maxFontSizeMultiplier={MAX_FONT_SIZE_MULTIPLIER}
      accessibilityRole={accessibilityRole}
      accessibilityLiveRegion={accessibilityLiveRegion}
      style={[styles.base, variantStyles[variant], dynamicStyles.text, style]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    fontFamily: Typography.fontFamily.regular,
  },
});

const variantStyles: Record<TextVariant, TextStyle> = {
  title: {
    fontSize: Typography.fontSize.xxl,
    fontFamily: Typography.fontFamily.bold,
    lineHeight: Typography.fontSize.xxl * Typography.lineHeight.tight,
  },
  subtitle: {
    fontSize: Typography.fontSize.xl,
    fontFamily: Typography.fontFamily.semiBold,
    lineHeight: Typography.fontSize.xl * Typography.lineHeight.normal,
  },
  body: {
    fontSize: Typography.fontSize.md,
    fontFamily: Typography.fontFamily.regular,
    lineHeight: Typography.fontSize.md * Typography.lineHeight.normal,
  },
  label: {
    fontSize: Typography.fontSize.sm,
    fontFamily: Typography.fontFamily.medium,
  },
  caption: {
    fontSize: Typography.fontSize.xs,
    fontFamily: Typography.fontFamily.regular,
  },
};

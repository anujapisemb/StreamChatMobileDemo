/**
 * ThemedText
 *
 * A text component that automatically applies the correct color from the
 * active theme. Accepts a `variant` prop for typography hierarchy.
 */
import React, { useMemo } from 'react';
import { Text, TextStyle, StyleSheet, StyleProp } from 'react-native';

import { useThemeColors } from '@/hooks/useThemeColors';
import { Typography } from '@/constants/Typography';

type TextVariant = 'title' | 'subtitle' | 'body' | 'caption' | 'label';

interface ThemedTextProps {
  children: React.ReactNode;
  variant?: TextVariant;
  style?: StyleProp<TextStyle>;
  muted?: boolean;
  numberOfLines?: number;
}

export function ThemedText({
  children,
  variant = 'body',
  style,
  muted = false,
  numberOfLines,
}: ThemedTextProps): React.ReactElement {
  const { colors } = useThemeColors();

  const dynamicStyles = useMemo(
    () =>
      StyleSheet.create({
        text: {
          color: muted ? colors.textMuted : colors.text,
        },
      }),
    [colors, muted]
  );

  return (
    <Text
      numberOfLines={numberOfLines}
      style={[
        styles.base,
        variantStyles[variant],
        dynamicStyles.text,
        style,
      ]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    fontFamily: 'System',
  },
});

const variantStyles: Record<TextVariant, TextStyle> = {
  title: {
    fontSize: Typography.fontSize.xxl,
    fontWeight: Typography.fontWeight.bold,
    lineHeight: Typography.fontSize.xxl * Typography.lineHeight.tight,
  },
  subtitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.semiBold,
    lineHeight: Typography.fontSize.xl * Typography.lineHeight.normal,
  },
  body: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.regular,
    lineHeight: Typography.fontSize.md * Typography.lineHeight.normal,
  },
  label: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
  },
  caption: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.regular,
  },
};

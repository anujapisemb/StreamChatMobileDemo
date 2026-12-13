/**
 * Card
 *
 * Reusable surface container with rounded corners, consistent padding,
 * and three visual variants. Pass onPress to make it tappable (Pressable).
 *
 * Variants:
 *   default  — surface background + border (most common, matches Home cards)
 *   outlined — transparent background + stronger border (form sections)
 *   elevated — surface background + platform shadow/elevation
 *
 * @example
 *   <Card>
 *     <ThemedText>Content</ThemedText>
 *   </Card>
 *
 * @example Pressable elevated card
 *   <Card variant="elevated" onPress={handlePress}>
 *     <ThemedText>Tap me</ThemedText>
 *   </Card>
 */
import React, { useMemo } from 'react';
import { Platform, Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { Radius } from '@/constants/Radius';
import { Spacing, type SpacingKey } from '@/constants/Spacing';
import { useThemeColors } from '@/hooks/useThemeColors';

type CardVariant = 'default' | 'outlined' | 'elevated';

interface CardProps {
  children: React.ReactNode;
  /** Visual style variant. @default 'default' */
  variant?: CardVariant;
  /**
   * Inner padding key from the Spacing scale, or false for no padding.
   * @default 'lg'
   */
  padding?: SpacingKey | false;
  /** If provided the card renders as a Pressable with 0.85 opacity on press. */
  onPress?: () => void;
  /**
   * Screen-reader label, used only with `onPress`. It replaces what the children
   * would announce, so include everything the card says.
   */
  accessibilityLabel?: string;
  style?: ViewStyle;
}

export function Card({
  children,
  variant = 'default',
  padding = 'lg',
  onPress,
  accessibilityLabel,
  style,
}: CardProps): React.ReactElement {
  const { colors } = useThemeColors();

  const variantStyle = useMemo<ViewStyle>(() => {
    switch (variant) {
      case 'outlined':
        return {
          backgroundColor: 'transparent',
          borderWidth: 1.5,
          borderColor: colors.border,
        };
      case 'elevated':
        return {
          backgroundColor: colors.surface,
          borderWidth: 0,
          ...Platform.select({
            ios: {
              shadowColor: colors.shadow,
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.08,
              shadowRadius: 8,
            },
            android: { elevation: 4 },
            default: {},
          }),
        };
      default:
        return {
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
        };
    }
  }, [variant, colors]);

  const resolvedPadding = padding === false ? 0 : Spacing[padding];

  const containerStyle: ViewStyle[] = [styles.base, variantStyle, { padding: resolvedPadding }, style ?? {}];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [...containerStyle, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={containerStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.lg,
    marginBottom: Spacing.md,
  },
  pressed: {
    opacity: 0.85,
  },
});

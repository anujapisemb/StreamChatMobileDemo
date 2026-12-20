/**
 * Button
 *
 * The single pressable-with-a-label in the app: filled actions and text links.
 * Uses Pressable for native-feel pressed states.
 *
 * Variants:
 *   primary | secondary | danger — filled, 48pt tall
 *   link                         — text only, sized to its label (inline links, back buttons)
 *
 * @example
 *   <Button title={t('common.save')} onPress={handleSave} loading={isSaving} />
 *
 * @example Back link with an icon
 *   <Button variant="link" icon="chevron-back" title={t('auth.register.signIn')} onPress={goBack} />
 */
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, ViewStyle } from 'react-native';
import { Radius } from '@/constants/Radius';
import { Spacing } from '@/constants/Spacing';
import { Typography } from '@/constants/Typography';
import { useThemeColors } from '@/hooks/useThemeColors';
import { AppIcon, type AppIconName } from './AppIcon';
import { ThemedText } from './ThemedText';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'link';

interface ButtonProps {
  title: string;
  onPress: () => void;
  /** @default 'primary' */
  variant?: ButtonVariant;
  /** Optional icon rendered before the title, in the title's colour. */
  icon?: AppIconName;
  disabled?: boolean;
  /** Replaces the title with a spinner and blocks presses. */
  loading?: boolean;
  /** Screen-reader label. Defaults to `title`. */
  accessibilityLabel?: string;
  style?: ViewStyle;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  loading = false,
  accessibilityLabel,
  style,
}: ButtonProps): React.ReactElement {
  const { colors } = useThemeColors();
  const isLink = variant === 'link';

  const { background, foreground } = {
    primary: { background: colors.primary, foreground: colors.primaryForeground },
    secondary: { background: colors.secondary, foreground: colors.secondaryForeground },
    danger: { background: colors.danger, foreground: colors.dangerForeground },
    link: { background: 'transparent', foreground: colors.primary },
  }[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      // Links are shorter than the 44pt touch target, so extend the hit area instead of the layout.
      hitSlop={isLink ? Spacing.sm : undefined}
      style={({ pressed }) => [
        styles.base,
        isLink ? styles.link : styles.filled,
        { backgroundColor: background },
        (pressed || disabled) && styles.pressedOrDisabled,
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator color={foreground} />
      ) : (
        <>
          {icon ? (
            <AppIcon
              name={icon}
              size={18}
              color={foreground}
            />
          ) : null}
          <ThemedText
            variant="label"
            style={[styles.label, !isLink && styles.filledLabel, { color: foreground }]}
          >
            {title}
          </ThemedText>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  filled: {
    paddingVertical: Spacing.sm + Spacing.xs,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.md,
    minHeight: 48,
  },
  link: {
    paddingVertical: Spacing.xs,
  },
  label: {
    flexShrink: 1, // lets long labels wrap inside the row instead of overflowing
    fontFamily: Typography.fontFamily.semiBold,
    textAlign: 'center',
  },
  filledLabel: {
    fontSize: Typography.fontSize.md,
  },
  pressedOrDisabled: {
    opacity: 0.7,
  },
});

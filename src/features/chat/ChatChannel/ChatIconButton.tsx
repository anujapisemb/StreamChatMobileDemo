/**
 * ChatIconButton.tsx — icon-only button for the chat screens (back, send). Feature-local: the shared `Button` always
 * has a title. Promote to `src/components` if another feature needs one.
 */
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { AppIcon, type AppIconName } from '@/components';
import { Radius } from '@/constants/Radius';
import { Spacing } from '@/constants/Spacing';
import { useThemeColors } from '@/hooks/useThemeColors';

const SIZE = Spacing.xl + Spacing.md; // 48: above the 44pt minimum touch target

interface ChatIconButtonProps {
  icon: AppIconName;
  /** The screen-reader name: an icon alone announces as a bare "button". */
  label: string;
  onPress: () => void;
  /** `filled` is the primary action (send); `outlined` is secondary (back). */
  variant?: 'filled' | 'outlined';
  disabled?: boolean;
}

export function ChatIconButton({
  icon,
  label,
  onPress,
  variant = 'outlined',
  disabled = false,
}: ChatIconButtonProps): React.ReactElement {
  const { colors } = useThemeColors();
  const filled = variant === 'filled';
  const active = filled && !disabled;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.base,
        filled ? styles.circle : styles.square,
        {
          backgroundColor: active ? colors.primary : filled ? colors.secondary : colors.surface,
          borderColor: colors.border,
          borderWidth: filled ? 0 : 1,
        },
      ]}
    >
      <AppIcon
        name={icon}
        size={24}
        color={active ? colors.primaryForeground : filled ? colors.textMuted : colors.text}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: SIZE,
    height: SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  square: {
    borderRadius: Radius.md,
  },
  circle: {
    borderRadius: SIZE / 2, // perfect circle from the element's own size
  },
});

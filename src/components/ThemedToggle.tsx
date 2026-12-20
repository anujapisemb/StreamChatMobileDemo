/**
 * ThemedToggle
 *
 * A row component combining an optional icon, label text, optional description,
 * and a Switch — extracted from the Settings dark-mode row pattern so it can
 * be reused across any settings-style toggle.
 *
 * @example
 *   <ThemedToggle
 *     icon="moon-outline"
 *     label="Dark Mode"
 *     value={isDark}
 *     onValueChange={toggleTheme}
 *   />
 *
 * @example With description
 *   <ThemedToggle
 *     icon="notifications-outline"
 *     label="Push Notifications"
 *     description="Receive alerts for new messages"
 *     value={notificationsEnabled}
 *     onValueChange={setNotificationsEnabled}
 *   />
 */
import React from 'react';
import { StyleSheet, Switch, View, ViewStyle } from 'react-native';
import { Spacing } from '@/constants/Spacing';
import { useThemeColors } from '@/hooks/useThemeColors';
import { AppIcon, type AppIconName } from './AppIcon';
import { ThemedText } from './ThemedText';

interface ThemedToggleProps {
  /** Row label. */
  label: string;
  /** Controlled value of the switch. */
  value: boolean;
  onValueChange: (value: boolean) => void;
  /** Optional Ionicons icon displayed to the left of the label. */
  icon?: AppIconName;
  /** Optional secondary text rendered below the label. */
  description?: string;
  /** Disables interaction and reduces opacity. */
  disabled?: boolean;
  style?: ViewStyle;
}

export function ThemedToggle({
  label,
  value,
  onValueChange,
  icon,
  description,
  disabled = false,
  style,
}: ThemedToggleProps): React.ReactElement {
  const { colors } = useThemeColors();

  return (
    <View style={[styles.row, disabled && styles.disabled, style]}>
      {/* Left side: icon + labels */}
      <View style={styles.left}>
        {icon ? (
          <AppIcon
            name={icon}
            size={24}
            color={colors.text}
            style={styles.icon}
          />
        ) : null}
        <View style={styles.labelBlock}>
          <ThemedText variant="body">{label}</ThemedText>
          {description ? (
            <ThemedText
              variant="caption"
              muted
              style={styles.description}
            >
              {description}
            </ThemedText>
          ) : null}
        </View>
      </View>

      {/* Right side: Switch */}
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor={colors.primaryForeground}
        accessibilityLabel={label}
        accessibilityHint={description}
        accessibilityRole="switch"
        accessibilityState={{ checked: value, disabled }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: Spacing.sm,
  },
  icon: {
    // Ionicons renders inline — no extra wrapper needed
  },
  labelBlock: {
    flex: 1,
  },
  description: {
    marginTop: 2,
  },
  disabled: {
    opacity: 0.45,
  },
});

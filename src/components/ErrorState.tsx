/**
 * ErrorState
 *
 * Shown when a data fetch or action fails.
 * Renders an icon, title, optional message, and a retry button.
 * All text props have sensible defaults so call-sites only need to pass onRetry.
 *
 * @example Minimal — just a retry handler
 *   <ErrorState onRetry={refetch} />
 *
 * @example Custom copy
 *   <ErrorState
 *     icon="wifi-outline"
 *     title="No internet connection"
 *     message="Check your network settings and try again."
 *     retryLabel="Reconnect"
 *     onRetry={retry}
 *   />
 */
import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { Spacing } from '@/constants/Spacing';
import { useAppTranslation } from '@/hooks/useAppTranslation';
import { useThemeColors } from '@/hooks/useThemeColors';
import { AppIcon, type AppIconName } from './AppIcon';
import { Button } from './Button';
import { ThemedText } from './ThemedText';

export interface ErrorStateProps {
  /** @default 'alert-circle-outline' */
  icon?: AppIconName;
  /** Defaults to the translated `common.errorTitle`. */
  title?: string;
  /** Additional context for the error. */
  message?: string;
  /** Defaults to the translated `common.retry`. */
  retryLabel?: string;
  onRetry?: () => void;
  style?: ViewStyle;
}

export function ErrorState({
  icon = 'alert-circle-outline',
  title,
  message,
  retryLabel,
  onRetry,
  style,
}: ErrorStateProps): React.ReactElement {
  const { colors } = useThemeColors();
  const { t } = useAppTranslation();

  return (
    <View
      style={[styles.container, style]}
      accessibilityRole="alert"
      accessibilityLiveRegion="assertive"
    >
      <AppIcon
        name={icon}
        size={56}
        color={colors.danger}
        style={styles.icon}
      />
      <ThemedText
        variant="subtitle"
        style={styles.title}
      >
        {title ?? t('common.errorTitle')}
      </ThemedText>
      {message ? (
        <ThemedText
          variant="body"
          muted
          style={styles.message}
        >
          {message}
        </ThemedText>
      ) : null}
      {onRetry ? (
        <Button
          title={retryLabel ?? t('common.retry')}
          onPress={onRetry}
          variant="secondary"
          style={styles.retryButton}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xxl,
  },
  icon: {
    marginBottom: Spacing.lg,
  },
  title: {
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  message: {
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  retryButton: {
    minWidth: 140,
  },
});

/**
 * Loader
 *
 * Two modes:
 *   inline    — a centred spinner that flows with content (default)
 *   fullScreen — an absolute overlay spinner that blocks the full screen
 *
 * @example Inline (inside a card, list header, etc.)
 *   <Loader />
 *
 * @example Full-screen blocking loader
 *   <Loader fullScreen message="Loading your data…" />
 */
import React from 'react';
import { ActivityIndicator, StyleSheet, View, ViewStyle } from 'react-native';
import { Radius } from '@/constants/Radius';
import { Spacing } from '@/constants/Spacing';
import { useAppTranslation } from '@/hooks/useAppTranslation';
import { useThemeColors } from '@/hooks/useThemeColors';
import { ThemedText } from './ThemedText';

interface LoaderProps {
  /**
   * Renders an absolute-fill semi-transparent overlay instead of an inline view.
   * @default false
   */
  fullScreen?: boolean;
  /** ActivityIndicator size. @default 'large' */
  size?: 'small' | 'large';
  /** Override the spinner colour. Defaults to the theme primary colour. */
  color?: string;
  /** Optional status text rendered below the spinner. */
  message?: string;
  style?: ViewStyle;
}

export function Loader({ fullScreen = false, size = 'large', color, message, style }: LoaderProps): React.ReactElement {
  const { colors } = useThemeColors();
  const { t } = useAppTranslation();
  const spinnerColor = color ?? colors.primary;

  const content = (
    <View
      style={styles.inner}
      accessible
      accessibilityRole="progressbar"
      accessibilityLiveRegion="polite"
      accessibilityLabel={message ?? t('common.loading')}
    >
      <ActivityIndicator
        size={size}
        color={spinnerColor}
      />
      {message ? (
        <ThemedText
          variant="caption"
          muted
          style={[styles.message, fullScreen && { color: colors.overlayForeground }]}
        >
          {message}
        </ThemedText>
      ) : null}
    </View>
  );

  if (fullScreen) {
    return (
      <View
        style={[styles.overlay, { backgroundColor: colors.overlay }, style]}
        pointerEvents="box-none"
      >
        <View style={[styles.overlayCard, { backgroundColor: colors.overlay }]}>{content}</View>
      </View>
    );
  }

  return <View style={[styles.inline, style]}>{content}</View>;
}

const styles = StyleSheet.create({
  inline: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  overlayCard: {
    borderRadius: Radius.lg,
    padding: Spacing.xl,
  },
  inner: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  message: {
    marginTop: Spacing.xs,
  },
});

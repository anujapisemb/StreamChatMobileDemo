/**
 * EmptyState
 *
 * Shown when a list or data fetch returns no results.
 * Renders a centred icon, title, optional description, and optional CTA button.
 *
 * @example
 *   <EmptyState
 *     icon="search-outline"
 *     title="No results found"
 *     message="Try adjusting your search or filters."
 *     ctaLabel="Clear filters"
 *     onCta={clearFilters}
 *   />
 */
import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { Spacing } from '@/constants/Spacing';
import { AppIcon, type AppIconName } from './AppIcon';
import { Button } from './Button';
import { ThemedText } from './ThemedText';

export interface EmptyStateProps {
  /** Icon to display. @default 'file-tray-outline' */
  icon?: AppIconName;
  /** Primary text — required and should be short. */
  title: string;
  /** Secondary descriptive text. */
  message?: string;
  /** Label for the action button. Only rendered when onCta is also provided. */
  ctaLabel?: string;
  onCta?: () => void;
  style?: ViewStyle;
}

export function EmptyState({
  icon = 'file-tray-outline',
  title,
  message,
  ctaLabel,
  onCta,
  style,
}: EmptyStateProps): React.ReactElement {
  return (
    <View
      style={[styles.container, style]}
      accessibilityLiveRegion="polite"
    >
      <AppIcon
        name={icon}
        size={56}
        style={styles.icon}
      />
      <ThemedText
        variant="subtitle"
        style={styles.title}
      >
        {title}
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
      {ctaLabel && onCta ? (
        <Button
          title={ctaLabel}
          onPress={onCta}
          variant="secondary"
          style={styles.cta}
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
    opacity: 0.45,
  },
  title: {
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  message: {
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  cta: {
    minWidth: 160,
  },
});

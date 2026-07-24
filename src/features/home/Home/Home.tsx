/**
 * Home.tsx — View layer
 *
 * Pure UI component: renders state provided by useHomeViewModel().
 * No direct state management or business logic here.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppIcon, type AppIconName } from '@/components/AppIcon';
import { AppPageTemplate } from '@/components/AppPageTemplate';
import { Card } from '@/components/Card';
import { ThemedText } from '@/components/ThemedText';
import { Spacing } from '@/constants/Spacing';
import { useIsTablet } from '@/hooks/useIsTablet';
import { createHomeStyles } from './Home.styles';
import { useHomeViewModel } from './Home.viewmodel';

export function Home(): React.ReactElement {
  const { greeting, subtitle, description, colors, t } = useHomeViewModel();
  const styles = createHomeStyles(colors);
  const isTablet = useIsTablet();
  // colors still needed for badge/greetingRow styles

  return (
    <AppPageTemplate contentStyle={{ paddingTop: Spacing.xxl, paddingBottom: Spacing.xxl }}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.badge}>
          <ThemedText
            variant="caption"
            style={styles.badgeText}
          >
            {t('home.badge')}
          </ThemedText>
        </View>
        <View style={styles.greetingRow}>
          <ThemedText
            variant="title"
            style={styles.greetingText}
          >
            {greeting}
          </ThemedText>
          <AppIcon
            name="hand-right"
            size={28}
          />
        </View>
        <ThemedText
          variant="subtitle"
          muted
        >
          {subtitle}
        </ThemedText>
      </View>

      {/* Description Card */}
      <Card>
        <AppIcon
          name="construct-outline"
          size={28}
          style={{ marginBottom: Spacing.sm }}
        />
        <ThemedText
          variant="label"
          style={{ marginBottom: Spacing.xs }}
        >
          {t('home.aboutTitle')}
        </ThemedText>
        <ThemedText
          variant="body"
          muted
        >
          {description}
        </ThemedText>
      </Card>

      {/* Architecture Overview Cards — 2 columns on tablet, stacked on phone */}
      <View style={isTablet ? layoutStyles.archCardGrid : undefined}>
        <ArchCard
          icon="layers-outline"
          title={t('home.cards.mvvm.title')}
          body={t('home.cards.mvvm.body')}
          isTablet={isTablet}
        />
        <ArchCard
          icon="navigate-circle-outline"
          title={t('home.cards.router.title')}
          body={t('home.cards.router.body')}
          isTablet={isTablet}
        />
        <ArchCard
          icon="moon-outline"
          title={t('home.cards.theme.title')}
          body={t('home.cards.theme.body')}
          isTablet={isTablet}
        />
        <ArchCard
          icon="globe-outline"
          title={t('home.cards.i18n.title')}
          body={t('home.cards.i18n.body')}
          isTablet={isTablet}
        />
      </View>
    </AppPageTemplate>
  );
}

// ─── Internal sub-component ───────────────────────────────────────────────────
interface ArchCardProps {
  icon: AppIconName;
  title: string;
  body: string;
  isTablet: boolean;
}

function ArchCard({ icon, title, body, isTablet }: ArchCardProps) {
  return (
    <Card style={isTablet ? layoutStyles.archCardTablet : undefined}>
      <AppIcon
        name={icon}
        size={28}
        style={{ marginBottom: Spacing.sm }}
      />
      <ThemedText
        variant="label"
        style={{ marginBottom: Spacing.xs }}
      >
        {title}
      </ThemedText>
      <ThemedText
        variant="body"
        muted
      >
        {body}
      </ThemedText>
    </Card>
  );
}

// Structural (non-themed) layout styles — separate from createHomeStyles() since
// these don't depend on colors and are shared by the module-level ArchCard component.
const layoutStyles = StyleSheet.create({
  archCardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  archCardTablet: {
    width: '48%',
  },
});

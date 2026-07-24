/**
 * Settings.tsx — View layer
 *
 * Pure UI component: theme toggle + language selector.
 * All state and logic delegated to useSettingsViewModel().
 */
import React from 'react';
import { Pressable, View } from 'react-native';
import { AppIcon } from '@/components/AppIcon';
import { AppPageTemplate } from '@/components/AppPageTemplate';
import { SegmentedControl } from '@/components/SegmentedControl';
import { ThemedText } from '@/components/ThemedText';
import { ThemedToggle } from '@/components/ThemedToggle';
import { Spacing } from '@/constants/Spacing';
import { createSettingsStyles } from './Settings.styles';
import { useSettingsViewModel } from './Settings.viewmodel';

export function Settings(): React.ReactElement {
  const { isDark, toggleTheme, language, changeLanguage, handleLogout, t, colors, LANGUAGES } = useSettingsViewModel();
  const styles = createSettingsStyles(colors);

  return (
    <AppPageTemplate
      contentStyle={{ paddingTop: Spacing.lg, paddingBottom: Spacing.xxl }}
      title={t('settings.title')}
    >
      {/* ── Appearance Section ─────────────────────────────────── */}
      <ThemedText
        variant="label"
        muted
        style={styles.sectionTitle}
      >
        {t('settings.appearance').toUpperCase()}
      </ThemedText>

      <View style={styles.section}>
        <ThemedToggle
          icon="moon-outline"
          label={t('settings.darkMode')}
          value={isDark}
          onValueChange={toggleTheme}
        />
      </View>

      {/* ── Language Section ───────────────────────────────────── */}
      <ThemedText
        variant="label"
        muted
        style={styles.sectionTitle}
      >
        {t('settings.language').toUpperCase()}
      </ThemedText>

      <View style={styles.section}>
        <SegmentedControl
          label={t('settings.selectLanguage')}
          options={LANGUAGES}
          value={language}
          onChange={changeLanguage}
        />
      </View>

      {/* ── Account Section ────────────────────────────────────── */}
      <ThemedText
        variant="label"
        muted
        style={styles.sectionTitle}
      >
        {t('settings.account').toUpperCase()}
      </ThemedText>

      <View style={styles.section}>
        <Pressable
          onPress={handleLogout}
          style={({ pressed }) => [styles.logoutRow, { opacity: pressed ? 0.6 : 1 }]}
          accessibilityRole="button"
          accessibilityLabel={t('settings.logout')}
        >
          <AppIcon
            name="log-out-outline"
            size={24}
            color={colors.danger}
          />
          <ThemedText style={styles.logoutText}>{t('settings.logout')}</ThemedText>
        </Pressable>
      </View>
    </AppPageTemplate>
  );
}

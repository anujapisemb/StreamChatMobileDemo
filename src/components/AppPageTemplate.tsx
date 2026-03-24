/**
 * AppPageTemplate
 *
 * Standard screen scaffolding shared by every screen in the app.
 * Eliminates the duplicated SafeAreaView + ScrollView + KeyboardAvoidingView
 * boilerplate that previously appeared in every feature screen file.
 *
 * Wrapper composition (all layers are conditional):
 *
 *   SafeAreaView            ← always present; themed background
 *     KeyboardAvoidingView  ← only when avoidKeyboard={true}
 *       ScrollView | View   ← ScrollView when scrollable={true} (default)
 *         [title/subtitle]  ← only when title or subtitle props are given
 *         {children}
 *
 * @example Standard scrollable page (Home, Settings)
 *   <AppPageTemplate contentStyle={{ paddingTop: Spacing.xxl, paddingBottom: Spacing.xxl }}>
 *     ...
 *   </AppPageTemplate>
 *
 * @example Centered auth form with keyboard avoidance (Login)
 *   <AppPageTemplate avoidKeyboard centered contentStyle={{ paddingVertical: Spacing.xxl }}>
 *     ...
 *   </AppPageTemplate>
 *
 * @example Non-scrollable full-screen view
 *   <AppPageTemplate scrollable={false}>
 *     ...
 *   </AppPageTemplate>
 */
import React, { useMemo } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { useThemeColors } from '@/hooks/useThemeColors';
import { Spacing } from '@/constants/Spacing';
import { ThemedText } from './ThemedText';

export interface AppPageTemplateProps {
  children: React.ReactNode;

  /**
   * Wrap children in a ScrollView.
   * Set to false for full-screen map / camera / non-scrolling views.
   * @default true
   */
  scrollable?: boolean;

  /**
   * Wrap in a KeyboardAvoidingView — strongly recommended for any screen
   * that contains TextInput fields.
   * @default false
   */
  avoidKeyboard?: boolean;

  /**
   * Vertically center content within the scroll area — ideal for
   * login / error / empty-state screens.
   * Applies `flexGrow: 1, justifyContent: 'center'` to the content container.
   * @default false
   */
  centered?: boolean;

  /**
   * Apply the standard Spacing.lg (24) horizontal padding to the content area.
   * Disable only when the screen needs full-bleed edge-to-edge content.
   * @default true
   */
  padHorizontal?: boolean;

  /**
   * Optional page-level title rendered above children using the "title"
   * typography variant. Useful for simple screens that don't need a custom
   * header block.
   */
  title?: string;

  /**
   * Optional subtitle rendered below the title in the muted "body" variant.
   */
  subtitle?: string;

  /**
   * Which safe-area edges to inset.
   * Defaults to top-only because bottom insets on tab-bar screens are already
   * handled by the tab navigator.
   * @default ['top']
   */
  edges?: Edge[];

  /**
   * Additional styles applied to the outermost SafeAreaView.
   * Use sparingly — prefer contentStyle for most layout overrides.
   */
  style?: ViewStyle;

  /**
   * Additional styles merged into the ScrollView's contentContainerStyle
   * (or the plain View's style when scrollable={false}).
   * Primary use: per-screen paddingTop / paddingBottom / paddingVertical.
   */
  contentStyle?: ViewStyle;
}

export function AppPageTemplate({
  children,
  scrollable = true,
  avoidKeyboard = false,
  centered = false,
  padHorizontal = true,
  title,
  subtitle,
  edges = ['top'],
  style,
  contentStyle,
}: AppPageTemplateProps): React.ReactElement {
  const { colors } = useThemeColors();

  // Themed background — recomputed only when the active palette changes
  const dynamicStyles = useMemo(
    () =>
      StyleSheet.create({
        root: { backgroundColor: colors.background },
      }),
    [colors.background]
  );

  // Base content-container style derived from boolean props (stable reference
  // as long as the props don't change — avoids unnecessary ScrollView re-layouts)
  const baseContentStyle = useMemo<ViewStyle>(() => {
    const s: ViewStyle = {};
    if (padHorizontal) s.paddingHorizontal = Spacing.lg;
    if (centered) {
      s.flexGrow = 1;
      s.justifyContent = 'center';
    }
    return s;
  }, [padHorizontal, centered]);

  // Optional built-in page header (title + subtitle)
  const header =
    title || subtitle ? (
      <View style={styles.header}>
        {title ? (
          <ThemedText variant="title" style={styles.headerTitle}>
            {title}
          </ThemedText>
        ) : null}
        {subtitle ? (
          <ThemedText variant="body" muted>
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
    ) : null;

  // Inner content — ScrollView or plain View
  const body = scrollable ? (
    <ScrollView
      style={styles.fill}
      contentContainerStyle={[baseContentStyle, contentStyle]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {header}
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.fill, baseContentStyle, contentStyle]}>
      {header}
      {children}
    </View>
  );

  return (
    <SafeAreaView edges={edges} style={[styles.fill, dynamicStyles.root, style]}>
      {avoidKeyboard ? (
        <KeyboardAvoidingView
          style={styles.fill}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
          {body}
        </KeyboardAvoidingView>
      ) : (
        body
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  header: {
    marginBottom: Spacing.xl,
  },
  headerTitle: {
    marginBottom: Spacing.xs,
  },
});

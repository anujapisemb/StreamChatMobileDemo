/**
 * src/app/(tabs)/_layout.tsx — Tab Navigator Layout
 *
 * Defines the three primary tabs: Home, Orders and Settings.
 * Tab bar styling is driven by the active theme colors.
 */
import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon, ThemedText } from '@/components';
import { Typography } from '@/constants';
import { STREAM_CHAT_ENABLED } from '@/features/chat';
import { useAppTranslation } from '@/hooks/useAppTranslation';
import { useThemeColors } from '@/hooks/useThemeColors';

export default function TabLayout(): React.ReactElement {
  const { colors } = useThemeColors();
  const { t } = useAppTranslation();
  const { bottom } = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.tabIconSelected,
        tabBarInactiveTintColor: colors.tabIconDefault,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.tabBarBorder,
          borderTopWidth: 1,
          elevation: 0,
          // Ensure home indicator area is covered on iOS. Android draws edge-to-edge, so the fixed height
          // must add the system navigation bar inset or the bar renders underneath it.
          paddingBottom: Platform.OS === 'ios' ? 0 : 8 + bottom,
          height: Platform.OS === 'ios' ? 88 : 64 + bottom,
        },
        // ThemedText = Poppins + capped OS font scale, so labels fit the fixed bar height.
        tabBarLabel: ({ color, children }) => (
          <ThemedText
            variant="caption"
            style={[styles.tabLabel, { color }]}
          >
            {children}
          </ThemedText>
        ),
      }}
    >
      <Tabs.Screen
        name="home/index"
        options={{
          title: t('home.title'),
          tabBarIcon: ({ color }) => (
            <AppIcon
              name="home"
              size={28}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="orders/index"
        options={{
          title: t('orders.tab'),
          tabBarIcon: ({ color }) => (
            <AppIcon
              name="receipt"
              size={28}
              color={color}
            />
          ),
        }}
      />
      {/* Stream Chat POC: hidden (href: null) unless STREAM_CHAT=1 — see docs/features/stream-chat.md */}
      <Tabs.Screen
        name="chat"
        options={{
          href: STREAM_CHAT_ENABLED ? undefined : null,
          title: t('chat.tab'),
          tabBarIcon: ({ color }) => (
            <AppIcon
              name="chatbubbles-outline"
              size={28}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="settings/index"
        options={{
          title: t('settings.title'),
          tabBarIcon: ({ color }) => (
            <AppIcon
              name="settings"
              size={28}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabLabel: {
    fontFamily: Typography.fontFamily.semiBold,
  },
});

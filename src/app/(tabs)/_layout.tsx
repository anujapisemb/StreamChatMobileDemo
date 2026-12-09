/**
 * src/app/(tabs)/_layout.tsx — Tab Navigator Layout
 *
 * Defines the two primary tabs: Home and Settings.
 * Tab bar styling is driven by the active theme colors.
 */
import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { ThemedText } from '@/components';
import { Typography } from '@/constants';
import { useAppTranslation } from '@/hooks/useAppTranslation';
import { useThemeColors } from '@/hooks/useThemeColors';

export default function TabLayout(): React.ReactElement {
  const { colors } = useThemeColors();
  const { t } = useAppTranslation();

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
          // Ensure home indicator area is covered on iOS
          paddingBottom: Platform.OS === 'ios' ? 0 : 8,
          height: Platform.OS === 'ios' ? 88 : 64,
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
            <Ionicons
              name="home"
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
            <Ionicons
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

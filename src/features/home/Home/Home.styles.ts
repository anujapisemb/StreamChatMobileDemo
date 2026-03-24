import { StyleSheet } from 'react-native';
import { Spacing } from '@/constants/Spacing';
import type { useThemeColors } from '@/hooks/useThemeColors';

export const createHomeStyles = (colors: ReturnType<typeof useThemeColors>['colors']) =>
  StyleSheet.create({
    header: {
      marginBottom: Spacing.xl,
    },
    badge: {
      backgroundColor: colors.primary + '20',
      borderRadius: 20,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.xs,
      alignSelf: 'flex-start',
      marginBottom: Spacing.lg,
    },
    badgeText: {
      color: colors.primary,
      fontWeight: '600',
    },
    greetingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: Spacing.sm,
    },
    greetingText: {
      marginRight: Spacing.sm,
    },
  });

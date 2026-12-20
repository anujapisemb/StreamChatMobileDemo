import { StyleSheet } from 'react-native';
import { Spacing } from '@/constants/Spacing';
import type { useThemeColors } from '@/hooks/useThemeColors';

export const createChatListStyles = (colors: ReturnType<typeof useThemeColors>['colors']) =>
  StyleSheet.create({
    content: {
      paddingTop: Spacing.lg,
    },
    section: {
      gap: Spacing.sm,
      paddingBottom: Spacing.md,
    },
    list: {
      flex: 1,
    },
    separator: {
      height: Spacing.sm,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.md,
    },
    rowText: {
      flex: 1,
      gap: Spacing.xs,
    },
    rowMeta: {
      alignItems: 'flex-end',
      gap: Spacing.xs,
    },
    badge: {
      minWidth: Spacing.lg,
      paddingHorizontal: Spacing.sm,
      paddingVertical: Spacing.xs,
      borderRadius: 9999,
      alignItems: 'center',
      backgroundColor: colors.primary,
    },
    badgeText: {
      color: colors.primaryForeground,
    },
  });

import { StyleSheet } from 'react-native';
import { Radius } from '@/constants/Radius';
import { Spacing } from '@/constants/Spacing';
import { Typography } from '@/constants/Typography';
import type { useThemeColors } from '@/hooks/useThemeColors';

export const createHomeStyles = (colors: ReturnType<typeof useThemeColors>['colors']) =>
  StyleSheet.create({
    header: {
      marginBottom: Spacing.xl,
    },
    badge: {
      backgroundColor: colors.primary + '20',
      borderRadius: Radius.full,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.xs,
      alignSelf: 'flex-start',
      marginBottom: Spacing.lg,
    },
    badgeText: {
      color: colors.primary,
      fontFamily: Typography.fontFamily.semiBold,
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

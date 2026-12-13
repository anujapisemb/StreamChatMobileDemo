import { StyleSheet } from 'react-native';
import { Spacing } from '@/constants/Spacing';
import { Typography } from '@/constants/Typography';
import type { useThemeColors } from '@/hooks/useThemeColors';

export const createSettingsStyles = (colors: ReturnType<typeof useThemeColors>['colors']) =>
  StyleSheet.create({
    section: {
      overflow: 'hidden',
      marginBottom: Spacing.lg,
    },
    sectionTitle: {
      marginBottom: Spacing.sm,
      paddingHorizontal: Spacing.xs,
    },
    logoutRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: Spacing.md,
      paddingHorizontal: Spacing.md,
      gap: Spacing.sm,
    },
    logoutText: {
      flexShrink: 1,
      color: colors.danger,
      fontFamily: Typography.fontFamily.medium,
    },
  });

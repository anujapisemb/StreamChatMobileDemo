import { StyleSheet } from 'react-native';

import { Spacing } from '@/constants/Spacing';
import { Typography } from '@/constants/Typography';
import type { useThemeColors } from '@/hooks/useThemeColors';

export const createRegisterStyles = (colors: ReturnType<typeof useThemeColors>['colors']) =>
  StyleSheet.create({
    backButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.xs,
      marginBottom: Spacing.xl,
      alignSelf: 'flex-start',
    },
    backText: {
      color: colors.primary,
      fontSize: Typography.fontSize.sm,
      fontWeight: '500',
    },
    header: {
      marginBottom: Spacing.xl,
    },
    title: {
      marginBottom: Spacing.xs,
    },
    form: {
      marginBottom: Spacing.lg,
    },
    divider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: Spacing.lg,
    },
    footer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: Spacing.xs,
      marginTop: Spacing.md,
    },
    footerLink: {
      color: colors.primary,
      fontSize: Typography.fontSize.sm,
      fontWeight: '600',
    },
  });

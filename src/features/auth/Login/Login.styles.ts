import { StyleSheet } from 'react-native';

import { Spacing } from '@/constants/Spacing';
import { Typography } from '@/constants/Typography';
import type { useThemeColors } from '@/hooks/useThemeColors';

export const createLoginStyles = (colors: ReturnType<typeof useThemeColors>['colors']) =>
  StyleSheet.create({
    logoContainer: {
      alignItems: 'center',
      marginBottom: Spacing.xl,
    },
    logoCircle: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: colors.primary + '20',
      alignItems: 'center',
      justifyContent: 'center',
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
    forgotPasswordRow: {
      alignItems: 'flex-end',
      marginTop: -Spacing.sm,
      marginBottom: Spacing.lg,
    },
    forgotPasswordText: {
      color: colors.primary,
      fontSize: Typography.fontSize.sm,
      fontWeight: '500',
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

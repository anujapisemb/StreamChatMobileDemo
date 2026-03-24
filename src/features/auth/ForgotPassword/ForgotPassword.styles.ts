import { StyleSheet } from 'react-native';

import { Spacing } from '@/constants/Spacing';
import { Typography } from '@/constants/Typography';
import type { useThemeColors } from '@/hooks/useThemeColors';

export const createForgotPasswordStyles = (
  colors: ReturnType<typeof useThemeColors>['colors']
) =>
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
    // ─── Success state ────────────────────────────────────────────
    successContainer: {
      alignItems: 'center',
      paddingVertical: Spacing.xl,
    },
    successIconCircle: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: colors.success + '20',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: Spacing.lg,
    },
    successTitle: {
      marginBottom: Spacing.sm,
      textAlign: 'center',
    },
    successMessage: {
      textAlign: 'center',
      marginBottom: Spacing.xl,
    },
    // ─── Footer link ──────────────────────────────────────────────
    footerLink: {
      color: colors.primary,
      fontSize: Typography.fontSize.sm,
      fontWeight: '600',
      textAlign: 'center',
      marginTop: Spacing.lg,
    },
  });

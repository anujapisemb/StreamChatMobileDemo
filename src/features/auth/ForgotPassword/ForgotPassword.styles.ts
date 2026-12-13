import { StyleSheet } from 'react-native';
import { Spacing } from '@/constants/Spacing';
import type { useThemeColors } from '@/hooks/useThemeColors';

export const createForgotPasswordStyles = (colors: ReturnType<typeof useThemeColors>['colors']) =>
  StyleSheet.create({
    backButton: {
      marginBottom: Spacing.xl,
      alignSelf: 'flex-start',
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
      alignSelf: 'center',
      marginTop: Spacing.lg,
    },
  });

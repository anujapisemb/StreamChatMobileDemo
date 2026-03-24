import { StyleSheet } from 'react-native';
import { Spacing } from '@/constants/Spacing';
import type { useThemeColors } from '@/hooks/useThemeColors';

export const createSettingsStyles = (colors: ReturnType<typeof useThemeColors>['colors']) =>
  StyleSheet.create({
    section: {
      backgroundColor: colors.surface,
      borderRadius: 16,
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
      color: colors.danger,
      fontSize: 16,
      fontWeight: '500',
    },
  });

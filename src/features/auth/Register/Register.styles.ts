import { StyleSheet } from 'react-native';
import { Spacing } from '@/constants/Spacing';
import type { useThemeColors } from '@/hooks/useThemeColors';

export const createRegisterStyles = (colors: ReturnType<typeof useThemeColors>['colors']) =>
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
    divider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: Spacing.lg,
    },
    footer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      alignItems: 'center',
      gap: Spacing.xs,
      marginTop: Spacing.md,
    },
  });

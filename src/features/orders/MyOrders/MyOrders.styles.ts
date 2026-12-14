import { StyleSheet } from 'react-native';
import { Spacing } from '@/constants/Spacing';

export const createMyOrdersStyles = () =>
  StyleSheet.create({
    content: {
      paddingTop: Spacing.lg,
    },
    filter: {
      paddingHorizontal: 0,
      paddingTop: 0,
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: Spacing.md,
    },
    details: {
      flex: 1,
      gap: Spacing.xs,
    },
    summary: {
      flexShrink: 1,
      alignItems: 'flex-end',
      gap: Spacing.xs,
    },
    summaryText: {
      textAlign: 'right',
    },
  });

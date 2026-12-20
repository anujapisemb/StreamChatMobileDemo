import { StyleSheet } from 'react-native';
import { Radius } from '@/constants/Radius';
import { Spacing } from '@/constants/Spacing';
import type { useThemeColors } from '@/hooks/useThemeColors';

export const AVATAR_SIZE = Spacing.xl;

export const createChatChannelStyles = (colors: ReturnType<typeof useThemeColors>['colors']) =>
  StyleSheet.create({
    content: {
      paddingTop: Spacing.sm,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.md,
      paddingBottom: Spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerText: {
      flex: 1,
    },
    messages: {
      flex: 1,
    },
    messagesContent: {
      paddingVertical: Spacing.md,
      gap: Spacing.md,
    },
    composer: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: Spacing.sm,
      paddingTop: Spacing.sm,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    input: {
      flex: 1,
      marginBottom: 0,
    },
    sendButton: {
      paddingBottom: Spacing.xs,
    },
    // Messages from other people: avatar on the left, bubble and "Name · time" in a column beside it.
    rowTheirs: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: Spacing.sm,
    },
    avatar: {
      width: AVATAR_SIZE,
      height: AVATAR_SIZE,
      borderRadius: AVATAR_SIZE / 2, // perfect circle from the element's own size
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primary,
      marginBottom: Spacing.lg,
    },
    avatarText: {
      color: colors.primaryForeground,
    },
    columnTheirs: {
      flexShrink: 1,
      maxWidth: '82%',
      alignItems: 'flex-start',
      gap: Spacing.xs,
    },
    // Own messages: right-aligned bubble with the time under it.
    columnMine: {
      alignSelf: 'flex-end',
      maxWidth: '82%',
      alignItems: 'flex-end',
      gap: Spacing.xs,
    },
    bubble: {
      borderRadius: Radius.lg,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.sm + Spacing.xs,
    },
    bubbleMine: {
      backgroundColor: colors.primary,
    },
    bubbleTheirs: {
      backgroundColor: colors.secondary,
    },
    textMine: {
      color: colors.primaryForeground,
    },
    textTheirs: {
      color: colors.secondaryForeground,
    },
    failed: {
      color: colors.danger,
    },
  });

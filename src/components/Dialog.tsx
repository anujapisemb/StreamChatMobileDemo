/**
 * Dialog
 *
 * A centered overlay that interrupts the user flow and requires a response.
 * Backed by React Native's built-in Modal — zero extra dependencies.
 *
 * Use Dialog for: confirmation prompts, alerts, mid-flow forms, image previews.
 * Use BottomSheet for: filters, pickers, contextual panels (gesture-driven).
 *
 * @example Confirmation dialog
 *   <Dialog
 *     visible={showConfirm}
 *     onClose={() => setShowConfirm(false)}
 *     title="Delete item?"
 *   >
 *     <ThemedText muted>This action cannot be undone.</ThemedText>
 *     <Button title="Delete" variant="danger" onPress={handleDelete} />
 *   </Dialog>
 *
 * @example Full-screen dialog
 *   <Dialog visible={showPreview} onClose={close} fullScreen>
 *     <ImageViewer ... />
 *   </Dialog>
 */
import React from 'react';
import { Modal, Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Radius } from '@/constants/Radius';
import { Spacing } from '@/constants/Spacing';
import { useAppTranslation } from '@/hooks/useAppTranslation';
import { useThemeColors } from '@/hooks/useThemeColors';
import { AppIcon } from './AppIcon';
import { ThemedText } from './ThemedText';

interface DialogProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  /** Optional title displayed in the dialog header with a close button. */
  title?: string;
  /**
   * Whether tapping outside the dialog card dismisses it.
   * @default true
   */
  closeOnBackdrop?: boolean;
  /** @default 'fade' */
  animationType?: 'fade' | 'slide' | 'none';
  /**
   * Expands the card to fill the entire screen.
   * @default false
   */
  fullScreen?: boolean;
  /** Additional styles applied to the dialog card. */
  style?: ViewStyle;
}

export function Dialog({
  visible,
  onClose,
  children,
  title,
  closeOnBackdrop = true,
  animationType = 'fade',
  fullScreen = false,
  style,
}: DialogProps): React.ReactElement {
  const { colors } = useThemeColors();
  const { t } = useAppTranslation();
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType={animationType}
      statusBarTranslucent
      onRequestClose={onClose}
    >
      {/* Backdrop — tapping it closes the dialog when closeOnBackdrop=true */}
      <Pressable
        style={[styles.backdrop, { backgroundColor: colors.overlay }]}
        onPress={closeOnBackdrop ? onClose : undefined}
        accessibilityRole="none"
      >
        {/* Card — inner Pressable absorbs taps so they don't reach the backdrop */}
        <Pressable
          onPress={() => {
            /* stop propagation */
          }}
          style={[
            styles.card,
            { backgroundColor: colors.surface, shadowColor: colors.shadow },
            fullScreen && [
              styles.fullScreen,
              {
                paddingTop: insets.top,
                paddingBottom: insets.bottom,
              },
            ],
            style,
          ]}
          accessibilityRole="none"
          accessibilityViewIsModal
        >
          {/* Optional header */}
          {title ? (
            <View style={styles.header}>
              <ThemedText
                variant="subtitle"
                accessibilityRole="header"
                style={styles.headerTitle}
              >
                {title}
              </ThemedText>
              <Pressable
                onPress={onClose}
                style={styles.closeButton}
                accessibilityRole="button"
                accessibilityLabel={t('common.close')}
                hitSlop={8}
              >
                <AppIcon
                  name="close"
                  size={20}
                  color={colors.textMuted}
                />
              </Pressable>
            </View>
          ) : null}

          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  card: {
    width: '100%',
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    // iOS shadow
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    // Android shadow
    elevation: 12,
  },
  fullScreen: {
    position: 'absolute',
    inset: 0,
    borderRadius: 0,
    width: undefined,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  headerTitle: {
    flex: 1,
  },
  closeButton: {
    padding: Spacing.xs,
    marginLeft: Spacing.sm,
  },
});

/**
 * BottomSheet
 *
 * A thin, typed wrapper over @gorhom/bottom-sheet.
 * Slides up from the bottom edge with gesture-driven snap points and
 * scrollable inner content — complementary to Dialog (not a replacement).
 *
 * Use BottomSheet for: filters, action menus, pickers, map detail panels.
 * Use Dialog for: confirmations, alerts, centered forms.
 *
 * Prerequisites (already installed):
 *   @gorhom/bottom-sheet, react-native-reanimated, react-native-gesture-handler
 *   babel.config.js must include 'react-native-reanimated/plugin' as the last plugin.
 *   _layout.tsx root must be wrapped with <GestureHandlerRootView style={{ flex: 1 }}>.
 *
 * @example
 *   const [open, setOpen] = useState(false);
 *
 *   <BottomSheet
 *     visible={open}
 *     onClose={() => setOpen(false)}
 *     title="Sort & Filter"
 *     snapPoints={['45%']}
 *   >
 *     <FilterOptions />
 *   </BottomSheet>
 */
import React, { useCallback, useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import GorhomBottomSheet, {
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import { Radius } from '@/constants/Radius';
import { Spacing } from '@/constants/Spacing';
import { useAppTranslation } from '@/hooks/useAppTranslation';
import { useThemeColors } from '@/hooks/useThemeColors';
import { AppIcon } from './AppIcon';
import { ThemedText } from './ThemedText';

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  /**
   * Snap points as percentages or pixel values.
   * @default ['50%', '90%']
   */
  snapPoints?: (string | number)[];
  /** Optional title in the sheet header with a close button. */
  title?: string;
  /** Additional styles for the inner content container. */
  style?: ViewStyle;
}

export function BottomSheet({
  visible,
  onClose,
  children,
  snapPoints = ['50%', '90%'],
  title,
  style,
}: BottomSheetProps): React.ReactElement {
  const { colors } = useThemeColors();
  const { t } = useAppTranslation();
  const sheetRef = useRef<GorhomBottomSheet>(null);

  // Sync visible prop → imperative sheet API
  useEffect(() => {
    if (visible) {
      sheetRef.current?.snapToIndex(0);
    } else {
      sheetRef.current?.close();
    }
  }, [visible]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        onPress={onClose}
      />
    ),
    [onClose],
  );

  return (
    <GorhomBottomSheet
      ref={sheetRef}
      index={-1}
      snapPoints={snapPoints}
      enablePanDownToClose
      onClose={onClose}
      backdropComponent={renderBackdrop}
      backgroundStyle={{ backgroundColor: colors.surface }}
      handleIndicatorStyle={[styles.handle, { backgroundColor: colors.textMuted }]}
    >
      <BottomSheetView style={[styles.container, style]}>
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
      </BottomSheetView>
    </GorhomBottomSheet>
  );
}

const styles = StyleSheet.create({
  handle: {
    width: 40,
    height: 4,
    borderRadius: Radius.xs,
  },
  container: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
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

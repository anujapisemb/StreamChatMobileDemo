/**
 * ToastProvider
 *
 * Wrap the app root with this provider to enable toasts everywhere via useToast().
 * Renders an animated, safe-area-aware notification at the top of the screen.
 *
 * Variants: success | error | warning | info
 * Each auto-dismisses after `duration` ms (default 3 000).
 *
 * Usage in _layout.tsx:
 *   <ToastProvider>
 *     <Stack ... />
 *   </ToastProvider>
 *
 * Usage anywhere:
 *   const { show } = useToast();
 *   show({ message: 'Saved!', variant: 'success' });
 */
import React, { createContext, useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon, type AppIconName } from '@/components/AppIcon';
import { Spacing } from '@/constants/Spacing';
import { Typography } from '@/constants/Typography';
import { useThemeColors } from '@/hooks/useThemeColors';

// ─── Types ────────────────────────────────────────────────────────────────────

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface ToastConfig {
  /** Main toast message. */
  message: string;
  /** Optional bold title above the message. */
  title?: string;
  /** @default 'info' */
  variant?: ToastVariant;
  /** Auto-dismiss duration in ms. @default 3000 */
  duration?: number;
}

export interface ToastContextValue {
  /** Show a toast notification. */
  show: (config: ToastConfig) => void;
  /** Imperatively dismiss the active toast. */
  hide: () => void;
}

// ─── Context ──────────────────────────────────────────────────────────────────

export const ToastContext = createContext<ToastContextValue | null>(null);

// ─── Variant config ───────────────────────────────────────────────────────────

interface VariantMeta {
  icon: AppIconName;
  getColor: (colors: ReturnType<typeof useThemeColors>['colors']) => string;
}

const VARIANT_META: Record<ToastVariant, VariantMeta> = {
  success: { icon: 'checkmark-circle', getColor: (c) => c.success },
  error: { icon: 'close-circle', getColor: (c) => c.danger },
  warning: { icon: 'warning', getColor: (c) => c.warning },
  info: { icon: 'information-circle', getColor: (c) => c.primary },
};

// ─── Provider ─────────────────────────────────────────────────────────────────

export function ToastProvider({ children }: { children: React.ReactNode }): React.ReactElement {
  const { colors } = useThemeColors();
  const insets = useSafeAreaInsets();

  const [toast, setToast] = useState<ToastConfig | null>(null);
  const translateY = useRef(new Animated.Value(-100)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Animation helpers (stable — refs never change) ───────────────────────
  const animateIn = useCallback(() => {
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        tension: 120,
        friction: 12,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start();
  }, [translateY, opacity]);

  const animateOut = useCallback(
    (onDone?: () => void) => {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: -100,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start(() => onDone?.());
    },
    [translateY, opacity],
  );

  // ── Public API ───────────────────────────────────────────────────────────
  const hide = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    animateOut(() => setToast(null));
  }, [animateOut]);

  const show = useCallback(
    (config: ToastConfig) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      // Reset and show fresh
      translateY.setValue(-100);
      opacity.setValue(0);
      setToast(config);
      animateIn();
      timerRef.current = setTimeout(hide, config.duration ?? 3000);
    },
    [translateY, opacity, animateIn, hide],
  );

  // Cleanup on unmount
  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  // ── Render ───────────────────────────────────────────────────────────────
  const variant = toast?.variant ?? 'info';
  const meta = VARIANT_META[variant];
  const accentColor = meta.getColor(colors);

  return (
    <ToastContext.Provider value={{ show, hide }}>
      {children}

      {/* Absolutely positioned overlay — box-none passes touches through */}
      <View
        style={StyleSheet.absoluteFill}
        pointerEvents="box-none"
      >
        <Animated.View
          style={[
            styles.toast,
            {
              top: insets.top + Spacing.sm,
              backgroundColor: colors.surface,
              borderLeftColor: accentColor,
              transform: [{ translateY }],
              opacity,
            },
          ]}
          pointerEvents={toast ? 'auto' : 'none'}
        >
          {toast ? (
            <View style={styles.content}>
              {/* Accent icon */}
              <AppIcon
                name={meta.icon}
                size={22}
                color={accentColor}
                style={styles.icon}
              />

              {/* Text block */}
              <View style={styles.textBlock}>
                {toast.title ? (
                  <Animated.Text
                    style={[styles.toastTitle, { color: colors.text }]}
                    maxFontSizeMultiplier={Typography.maxFontSizeMultiplier}
                  >
                    {toast.title}
                  </Animated.Text>
                ) : null}
                <Animated.Text
                  style={[styles.toastMessage, { color: colors.textMuted }]}
                  maxFontSizeMultiplier={Typography.maxFontSizeMultiplier}
                >
                  {toast.message}
                </Animated.Text>
              </View>

              {/* Close button */}
              <Pressable
                onPress={hide}
                style={styles.closeButton}
                accessibilityRole="button"
                accessibilityLabel="Dismiss notification"
              >
                <AppIcon
                  name="close"
                  size={16}
                  color={colors.textMuted}
                />
              </Pressable>
            </View>
          ) : null}
        </Animated.View>
      </View>
    </ToastContext.Provider>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: Spacing.md,
    right: Spacing.md,
    borderRadius: 12,
    borderLeftWidth: 4,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    // iOS shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    // Android shadow
    elevation: 8,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  icon: {
    flexShrink: 0,
  },
  textBlock: {
    flex: 1,
  },
  toastTitle: {
    fontSize: Typography.fontSize.sm,
    fontFamily: Typography.fontFamily.semiBold,
    marginBottom: 2,
  },
  toastMessage: {
    fontSize: Typography.fontSize.sm,
    fontFamily: Typography.fontFamily.regular,
  },
  closeButton: {
    padding: Spacing.xs,
    flexShrink: 0,
  },
});

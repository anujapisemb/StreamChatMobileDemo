/**
 * SegmentedControl
 *
 * A data-driven row of mutually exclusive option buttons — exactly one active
 * at a time. The caller passes an `options` array, the current `value`, and
 * an `onChange` callback; the component handles all visual state internally.
 *
 * Extracted from the Settings language-picker pattern so it can be reused
 * anywhere a "pick one from N" selection is needed.
 *
 * @example Language picker (current Settings use case)
 *   <SegmentedControl
 *     label="Select Language"
 *     options={[
 *       { label: 'English', value: 'en' },
 *       { label: 'Deutsch', value: 'de' },
 *     ]}
 *     value={language}
 *     onChange={setLanguage}
 *   />
 *
 * @example Sort options
 *   <SegmentedControl
 *     options={[
 *       { label: 'Newest', value: 'newest' },
 *       { label: 'Popular', value: 'popular' },
 *       { label: 'Oldest', value: 'oldest' },
 *     ]}
 *     value={sort}
 *     onChange={setSort}
 *   />
 *
 * @example View mode toggle
 *   <SegmentedControl
 *     options={[
 *       { label: 'List', value: 'list' },
 *       { label: 'Grid', value: 'grid' },
 *     ]}
 *     value={viewMode}
 *     onChange={setViewMode}
 *   />
 */
import React, { useMemo } from 'react';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { Radius } from '@/constants/Radius';
import { Spacing } from '@/constants/Spacing';
import { useThemeColors } from '@/hooks/useThemeColors';
import { ThemedText } from './ThemedText';

export interface SegmentedControlOption<T extends string = string> {
  /** Display text for this option. */
  label: string;
  /** Value emitted via `onChange` when this option is selected. */
  value: T;
}

interface SegmentedControlProps<T extends string = string> {
  options: SegmentedControlOption<T>[];
  /** The currently selected value — must match one of the option values. */
  value: T;
  onChange: (value: T) => void;
  /** Optional caption rendered above the options row. */
  label?: string;
  style?: ViewStyle;
}

export function SegmentedControl<T extends string = string>({
  options,
  value,
  onChange,
  label,
  style,
}: SegmentedControlProps<T>): React.ReactElement {
  const { colors } = useThemeColors();

  return (
    <View style={[styles.wrapper, style]}>
      {label ? (
        <ThemedText
          variant="caption"
          muted
          style={styles.caption}
        >
          {label}
        </ThemedText>
      ) : null}

      <View style={styles.row}>
        {options.map((option) => (
          <Segment
            key={option.value}
            label={option.label}
            active={option.value === value}
            colors={colors}
            onPress={() => onChange(option.value)}
          />
        ))}
      </View>
    </View>
  );
}

// ─── Internal segment button ──────────────────────────────────────────────────
// Private implementation detail — not exported.

interface SegmentProps {
  label: string;
  active: boolean;
  colors: ReturnType<typeof useThemeColors>['colors'];
  onPress: () => void;
}

function Segment({ label, active, colors, onPress }: SegmentProps) {
  const dynamicStyles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          backgroundColor: active ? colors.primary : colors.background,
          borderColor: active ? colors.primary : colors.border,
        },
        text: {
          color: active ? colors.primaryForeground : colors.text,
        },
      }),
    [active, colors],
  );

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [styles.segment, dynamicStyles.container, pressed && styles.pressed]}
    >
      <ThemedText
        variant="label"
        style={[styles.segmentText, dynamicStyles.text]}
      >
        {label}
      </ThemedText>
    </Pressable>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
  },
  caption: {
    marginBottom: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  segment: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    alignItems: 'center',
    borderWidth: 1.5,
    paddingHorizontal: Spacing.xs,
    justifyContent: 'center',
  },
  segmentText: {
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
});

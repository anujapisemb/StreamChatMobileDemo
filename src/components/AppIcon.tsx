/**
 * AppIcon
 *
 * Unified icon gateway for the app. All screens must use this component
 * instead of importing icon libraries directly — this keeps third-party
 * icon library usage contained to a single file.
 *
 * Supports two modes (discriminated union — provide exactly one):
 *   • name        — renders an Ionicons vector icon
 *   • customIcon  — renders any ReactElement (e.g. an SVG component)
 *
 * @example Vector icon
 *   <AppIcon name="heart-outline" size={24} />
 *
 * @example Custom SVG
 *   <AppIcon customIcon={<MyLogoSvg />} size={40} />
 */
import React from 'react';
import { ColorValue, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '@/hooks/useThemeColors';

/** Exported so other files can type icon names without importing Ionicons directly. */
export type AppIconName = keyof typeof Ionicons.glyphMap;

type AppIconProps = ({ name: AppIconName; customIcon?: never } | { name?: never; customIcon: React.ReactElement }) & {
  /** Icon size in dp. For customIcon this sets the container width/height. @default 24 */
  size?: number;
  /**
   * Icon colour. Applies to vector icons only (customIcon controls its own colour).
   * Defaults to the active theme's text colour.
   */
  color?: ColorValue;
  /** Accessibility label for screen readers. */
  accessibilityLabel?: string;
  /** Additional styles on the wrapping View (customIcon) or icon element. */
  style?: ViewStyle;
};

export function AppIcon({
  name,
  customIcon,
  size = 24,
  color,
  accessibilityLabel,
  style,
}: AppIconProps): React.ReactElement {
  const { colors } = useThemeColors();
  const resolvedColor = color ?? colors.text;

  if (customIcon) {
    return (
      <View
        style={[{ width: size, height: size }, style]}
        accessibilityLabel={accessibilityLabel}
        accessible={!!accessibilityLabel}
      >
        {customIcon}
      </View>
    );
  }

  return (
    <Ionicons
      // name is guaranteed non-undefined in this branch by the discriminated union
      name={name!}
      size={size}
      // RN 0.88's ColorValue includes processed numbers and null, which Ionicons' types omit; it renders them fine.
      color={resolvedColor as Exclude<ColorValue, number | null>}
      accessibilityLabel={accessibilityLabel}
      // Ionicons accepts style as any, cast through unknown
      style={style as unknown as object}
    />
  );
}

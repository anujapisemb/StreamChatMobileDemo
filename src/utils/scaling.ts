/**
 * Opt-in device-relative scaling helpers.
 *
 * Spacing/Radius tokens stay fixed (Typography.fontSize is the exception —
 * built from normalize() below). Every screen is
 * built and reviewed against their literal values. Reach for these helpers
 * only for specific elements that should scale with device size (e.g. a
 * hero image or logo), not as a blanket replacement for the design tokens.
 *
 * Computed from Dimensions.get('window') at call time — intentionally not
 * reactive to rotation/resize, since these are meant to be called once
 * inside a StyleSheet.create() factory. For layout that must react live to
 * rotation or tablet split-view, use useIsTablet() instead.
 */
import { Dimensions, PixelRatio } from 'react-native';

const BASE_WIDTH = 375; // iPhone 13-17 width — standard RN/Figma reference frame
const BASE_HEIGHT = 812; // iPhone 13-17 height

const getWindow = () => Dimensions.get('window');

/** Linear width-ratio scale. Use for horizontal measurements. */
export const scale = (size: number): number => (getWindow().width / BASE_WIDTH) * size;

/** Linear height-ratio scale. Use for vertical measurements. */
export const verticalScale = (size: number): number => (getWindow().height / BASE_HEIGHT) * size;

/** Dampened width scale — grows more slowly than `scale`, avoids oversizing on large screens. */
export const moderateScale = (size: number, factor = 0.5): number => size + (scale(size) - size) * factor;

/** Dampened height scale — the vertical equivalent of `moderateScale`. */
export const moderateVerticalScale = (size: number, factor = 0.5): number =>
  size + (verticalScale(size) - size) * factor;

/**
 * Font-size scaling — dampened (factor 0.3) and pixel-rounded for crisp text.
 * Uses the device's SHORT side so the result doesn't depend on the
 * orientation the app happened to launch in (a phone in landscape must not
 * get tablet-sized fonts). Typography.fontSize is built from this.
 */
export const normalize = (size: number): number => {
  const { width, height } = getWindow();
  const ratio = Math.min(width, height) / BASE_WIDTH;
  return PixelRatio.roundToNearestPixel(size + (size * ratio - size) * 0.3);
};

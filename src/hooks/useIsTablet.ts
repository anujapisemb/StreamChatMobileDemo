/**
 * useIsTablet
 *
 * The real tablet-compatibility lever: use this for layout branching
 * (column counts, side-by-side vs stacked, navigation shape) rather than
 * scaling every measurement uniformly (see src/utils/scaling.ts for why).
 *
 * Reactive — updates live on rotation and iPad Split View/Slide Over via
 * React Native's built-in useWindowDimensions(), unlike a one-shot
 * Dimensions.get() read.
 *
 * Breakpoint: the smaller of width/height >= 600dp, matching Android's
 * standard "sw600dp" tablet resource qualifier. Using the smaller dimension
 * keeps the check orientation-independent — a tablet is still a tablet in
 * portrait or landscape, while a large phone in landscape isn't misclassified.
 */
import { useWindowDimensions } from 'react-native';

const TABLET_BREAKPOINT = 600;

export function useIsTablet(): boolean {
  const { width, height } = useWindowDimensions();
  return Math.min(width, height) >= TABLET_BREAKPOINT;
}

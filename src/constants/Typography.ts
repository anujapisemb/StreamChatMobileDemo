/**
 * Typography scale — font sizes, weights, and line heights.
 *
 * Font sizes go through two independent scalings:
 *  1. Device size — `normalize()` (dampened, short-side based) at module load,
 *     so a 16 on the 375pt baseline is ~15 on a small phone and ~21 on a tablet.
 *  2. User's OS font-size setting (iOS Dynamic Type / Android font scale) —
 *     applied by the OS at render time, capped at `MAX_FONT_SIZE_MULTIPLIER`.
 */
import { normalize } from '@/utils/scaling';

/**
 * Cap on the OS accessibility font scale. Text still grows with the user's
 * setting, but stops at 1.25x so layouts hold at the largest sizes. Text must
 * wrap rather than truncate. Every raw Text/TextInput passes this as
 * `maxFontSizeMultiplier`; ThemedText and ThemedTextInput already do.
 */
export const MAX_FONT_SIZE_MULTIPLIER = 1.25;

export const Typography = {
  fontSize: {
    xs: normalize(12),
    sm: normalize(14),
    md: normalize(16),
    lg: normalize(20),
    xl: normalize(24),
    xxl: normalize(32),
  },
  fontWeight: {
    regular: '400' as const,
    medium: '500' as const,
    semiBold: '600' as const,
    bold: '700' as const,
  },
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
  /**
   * Poppins static font families loaded via useFonts() in src/app/_layout.tsx.
   * Use these instead of fontWeight when setting fontFamily — static TTFs are
   * separate font files per weight, not a variable font, so fontFamily alone
   * determines the rendered weight. ThemedText applies these automatically
   * per variant; components rendering raw <Text> must set them explicitly.
   */
  fontFamily: {
    regular: 'Poppins-Regular',
    medium: 'Poppins-Medium',
    semiBold: 'Poppins-SemiBold',
    bold: 'Poppins-Bold',
  },
} as const;

/**
 * Typography scale — font sizes, weights, and line heights.
 *
 * Font sizes go through two independent scalings:
 *  1. Device size — `normalize()` (dampened, short-side based) at module load,
 *     so a 16 on the 375pt baseline is ~15 on a small phone and ~21 on a tablet.
 *  2. User's OS font-size setting (iOS Dynamic Type / Android font scale) —
 *     applied by the OS at render time, capped at `maxFontSizeMultiplier`.
 *     Every text-rendering component must pass it (ThemedText,
 *     ThemedTextInput and the toast already do).
 */
import { normalize } from '@/utils/scaling';

export const Typography = {
  fontSize: {
    xs: normalize(12),
    sm: normalize(14),
    md: normalize(16),
    lg: normalize(20),
    xl: normalize(24),
    xxl: normalize(32),
  },
  /**
   * Cap on the OS accessibility font scale. Text still grows with the user's
   * setting (accessibility), but stops at 1.3x so layouts don't explode at the
   * largest sizes — the same approach WhatsApp/Instagram-style apps take.
   * Tune here if design wants more/less headroom.
   */
  maxFontSizeMultiplier: 1.3,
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

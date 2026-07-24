/**
 * Typography scale — font sizes, weights, and line heights.
 */
export const Typography = {
  fontSize: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 20,
    xl: 24,
    xxl: 32,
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

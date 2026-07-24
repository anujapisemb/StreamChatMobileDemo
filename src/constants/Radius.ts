/**
 * Border-radius scale — use these tokens instead of hardcoded borderRadius values.
 *
 * Exception: perfect-circle radii (width / 2 on a square element) are a
 * computed relationship to that element's own size, not an independent
 * design constant — leave those as inline values rather than forcing them
 * into this scale.
 */
export const Radius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export type RadiusKey = keyof typeof Radius;

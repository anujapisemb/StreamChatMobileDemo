/**
 * Shared TypeScript types, interfaces, and enums used across the app.
 */
import { ImageProps, ImageSourcePropType } from 'react-native';
import { SvgProps } from 'react-native-svg';

// ─── Language ────────────────────────────────────────────────────────────────
// `SupportedLanguage` lives in `src/i18n/config.ts`, derived from SUPPORTED_LANGUAGES
// so the type and the runtime list can never disagree. Import it from there.

// ─── User ────────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  name: string;
  email: string;
}

// ─── Order ───────────────────────────────────────────────────────────────────
export type OrderStatus = 'onTheWay' | 'delivered' | 'cancelled';

export interface Order {
  number: string;
  itemName: string;
  /** Calendar date, `YYYY-MM-DD`. */
  date: string;
  /** In euros. */
  total: number;
  status: OrderStatus;
}

// ─── Api Response ────────────────────────────────────────────────────────────
export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

/** Normalized error shape thrown by ApiClient — catch this in ViewModels/thunks. */
export interface ApiError {
  message: string;
  status?: number;
}

// ─── Image ───────────────────────────────────────────────────────────────────
export interface CustomImageProps extends Omit<ImageProps, 'source'> {
  source: ImageSourcePropType | React.FC<SvgProps>;
  /** Hides a purely visual image from screen readers. Omit it, and pass `accessibilityLabel`, for a meaningful image. */
  decorative?: boolean;
}

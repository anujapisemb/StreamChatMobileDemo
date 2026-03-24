/**
 * Shared TypeScript types, interfaces, and enums used across the app.
 */
import { ImageProps, ImageSourcePropType } from 'react-native';
import { SvgProps } from 'react-native-svg';

// ─── Language ────────────────────────────────────────────────────────────────
export type SupportedLanguage = 'en' | 'de';

// ─── User ────────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  name: string;
  email: string;
}

// ─── Api Response ────────────────────────────────────────────────────────────
export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

// ─── Image ───────────────────────────────────────────────────────────────────
export interface CustomImageProps extends Omit<ImageProps, 'source'> {
  source: ImageSourcePropType | React.FC<SvgProps>;
}

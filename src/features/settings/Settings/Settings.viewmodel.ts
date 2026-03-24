/**
 * Settings.viewmodel.ts
 *
 * ViewModel layer for the Settings screen.
 * Owns theme toggling, language switching, and logout.
 * Persists theme via useThemeColors (MMKV under the hood).
 */
import { Alert } from "react-native";
import { useRouter } from "expo-router";

import { useThemeColors } from "@/hooks/useThemeColors";
import { useAppTranslation } from "@/hooks/useAppTranslation";
import { authStore } from "@/store/authStore";
import type { SupportedLanguage } from "@/i18n/config";
import { LANGUAGE_LABELS, SUPPORTED_LANGUAGES } from "@/i18n/config";
import { SegmentedControlOption } from "@/components";

interface SettingsViewModel {
  // Theme
  isDark: boolean;
  toggleTheme: () => void;
  // Language
  language: SupportedLanguage;
  changeLanguage: (lang: SupportedLanguage) => void;
  // Auth
  handleLogout: () => void;
  // i18n labels
  t: ReturnType<typeof useAppTranslation>["t"];
  colors: ReturnType<typeof useThemeColors>["colors"];
  LANGUAGES: SegmentedControlOption<SupportedLanguage>[];
}

export function useSettingsViewModel(): SettingsViewModel {
  const router = useRouter();
  const { colors, isDark, toggleTheme } = useThemeColors();
  const { t, language, changeLanguage } = useAppTranslation();

  // Built from LANGUAGE_LABELS so each language shows its native name
  // (e.g. always "Deutsch", not "German") — readable regardless of active locale.
  // Adding a language: update src/i18n/config.ts only.
  const LANGUAGES: SegmentedControlOption<SupportedLanguage>[] =
    SUPPORTED_LANGUAGES.map((lang) => ({
      label: LANGUAGE_LABELS[lang],
      value: lang,
    }));

  const handleLogout = () => {
    Alert.alert(t("settings.logout"), t("settings.logoutConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("settings.logout"),
        style: "destructive",
        onPress: () => {
          authStore.clearToken();
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  return {
    isDark,
    toggleTheme,
    language: language as SupportedLanguage,
    changeLanguage,
    handleLogout,
    t,
    colors,
    LANGUAGES,
  };
}

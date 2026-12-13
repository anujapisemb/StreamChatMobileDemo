# Accessibility

Load only if templates with interactive elements / images / forms churn.

- **Role + name.** `Pressable` / `TouchableOpacity` needs
  `accessibilityRole="button"` (or `link`). If the visible text is the
  name, that's enough. Icon-only controls need `accessibilityLabel`.
- **Don't put `onPress` on `View` or `Text`.** Those don't announce as
  buttons and have no pressed state. Mechanical check already flags this.
- **Images.** Informative → `accessibilityLabel`. Decorative →
  `accessible={false}`. Omitting both dumps the filename to VoiceOver.
- **Hit target.** ~44pt. `hitSlop` is fine; shrinking a tap target below
  that to match a design is a should-fix.
- **State.** Toggles/tabs: `accessibilityState={{ selected, checked,
  disabled }}`. A selected tab that only changes color is invisible to
  VoiceOver.
- **Contrast + font scale.** New text on a colored pill: check contrast.
  `allowFontScaling={false}` is blocking on any text, badges included. See
  "Font scale" in `styling.md` for the rule (device size, up to 1.25x).
- **Modals / sheets.** Focus should move in; Android back and iOS swipe
  should dismiss. Gorhom / RN Modal: don't leave `accessible` traps on
  the screen behind.
- **Reduce motion.** A looping animation (onboarding carousel autoplay)
  should respect `AccessibilityInfo.isReduceMotionEnabled()` or an
  equivalent. Missing it on new autoplay is a should-fix.

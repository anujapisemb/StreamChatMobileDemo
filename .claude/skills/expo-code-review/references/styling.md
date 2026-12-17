# Styling

Load only if StyleSheet / layout / theme churn is the largest area.

- **Tokens, not hex.** New colors go in the theme file (`Colors.ts` or
  equivalent). Screens read `useTheme()` / theme object. Exception: a
  library that requires a literal (QR, maps, SVG `fill`).
- **`StyleSheet.create` in `*.styles.ts`** (or next to the screen) if that's
  the repo pattern. Inline style objects on every render are not a blocking
  finding unless they allocate in a list row.
- **Flex, not margin hacks.** RN is flexbox. `gap` is fine on modern RN.
  `position: 'absolute'` for layout that should flow is the usual source of
  clipped CTAs on small phones.
- **Safe area.** `react-native-safe-area-context` + explicit `edges`.
  Padding a number "that looks like an iPhone notch" fails on Android
  gesture nav and iPad. Never add `paddingTop: 44`.
- **Keyboard.** Every form screen needs a keyboard strategy
  (`KeyboardAvoidingView` or `react-native-keyboard-controller`). Verify on
  **both** platforms — `behavior="padding"` is not a no-op on Android, it's
  often the wrong behavior. Don't wrap SafeArea *and* KeyboardAvoiding in a
  way that double-counts insets (see `lessons.md`).
- **Width.** `useWindowDimensions()` inside the component. Module-scope
  `Dimensions.get('window')` is stale on rotate / fold / split view.
- **Font scale.** Text must follow the device's text-size setting:
  - Below 1.25x, including sizes smaller than default: applied as-is.
  - Above 1.25x: limited to 1.25x, whatever the device is set to.

  `ThemedText` and `ThemedTextInput` already do this with
  `maxFontSizeMultiplier={MAX_FONT_SIZE_MULTIPLIER}`, which limits only the
  upper end. Any other raw text needs the same prop.
  `allowFontScaling={false}` is a blocking finding: it ignores the device
  setting completely, smaller sizes included. Leave the prop out; its
  default is `true`.
- **Room for larger text.** Text wraps; don't cut it off with
  `numberOfLines` to make it fit. Containers holding text use `minHeight`,
  not `height`; text in a row needs `flexShrink: 1`. Check at the smallest
  and largest device text sizes.
- **Lists.** `FlatList` / `FlashList` for anything unbounded. `ScrollView`
  mapping 200 rows is a should-fix on new code. `keyExtractor` stable.
- **Dark mode.** If the app has a theme context, a hardcoded `#fff`
  background on a new screen is a should-fix. If the app is light-only,
  don't invent a dark theme in this PR.

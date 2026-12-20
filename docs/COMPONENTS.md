# Component guide

Every shared component in `src/components/`, with its props and one example. Read this before building UI:
**reuse** what is here, **extend** it if it is nearly right, and **create** something new only when nothing fits.

- Import from the barrel: `import { Button, Card } from '@/components';`
- Every component supports light and dark themes and takes a `style` prop for layout overrides. (`PaginatedList`
  also takes `contentContainerStyle`, and `AppPageTemplate` takes `contentStyle`.)
- In props tables, **bold** means required.
- `__tests__/docs/components-guide.test.ts` fails if a component has no entry here. Update the props table in the
  same commit as the component.

## Which component do I need?

| The design shows | Use |
|---|---|
| A screen | [`AppPageTemplate`](#apppagetemplate) |
| Any text | [`ThemedText`](#themedtext) |
| A filled button | [`Button`](#button) |
| A text link, or a back link with a chevron | [`Button`](#button) with `variant="link"` |
| A text or password field | [`ThemedTextInput`](#themedtextinput) |
| A label with an on/off switch | [`ThemedToggle`](#themedtoggle) |
| A choice of 2 to 4 options, all visible | [`SegmentedControl`](#segmentedcontrol) |
| A choice from a longer list, filters, or an action menu | [`BottomSheet`](#bottomsheet) |
| "Are you sure?", or a short form over the screen | [`Dialog`](#dialog) |
| A bordered or raised block, or a group of rows | [`Card`](#card) |
| A plain block that only needs the theme background | [`ThemedView`](#themedview) |
| A list loaded from the API | [`PaginatedList`](#paginatedlist) |
| "Nothing here yet" | [`EmptyState`](#emptystate) |
| "Something went wrong", with retry | [`ErrorState`](#errorstate) |
| A spinner | [`Loader`](#loader), or `Button loading` for a submit |
| An icon | [`AppIcon`](#appicon) |
| A photo, logo or illustration | [`CustomImage`](#customimage) |
| A short message that disappears | [`useToast()`](#shared-hooks) |

Nothing matches? Use the `create-reusable-component` skill. Don't build a one-off version inside a screen.

## Screens and containers

### `AppPageTemplate`

The wrapper for every screen: safe area, scrolling, keyboard avoidance, side padding, and a centred column on
tablets.

**Don't use it** for a full-bleed map or camera, and never add your own `ScrollView` or `KeyboardAvoidingView` inside.

| Prop | Type | Default | Notes |
|---|---|---|---|
| **`children`** | `ReactNode` | | |
| `title` | `string` | | Page title above the content |
| `subtitle` | `string` | | Muted text below the title |
| `scrollable` | `boolean` | `true` | Use `false` when a list does the scrolling (`PaginatedList`) |
| `avoidKeyboard` | `boolean` | `false` | Use `true` on any screen with a text field |
| `centered` | `boolean` | `false` | Centres content vertically |
| `padHorizontal` | `boolean` | `true` | `Spacing.lg` on both sides |
| `constrainWidthOnTablet` | `boolean` | `true` | Caps the column at 640 on tablets |
| `edges` | `Edge[]` | `['top']` | Safe-area edges to inset. Outside the tabs, use `['top', 'bottom']` when something sits at the bottom |
| `contentStyle` | `ViewStyle` | | Per-screen vertical padding |
| `style` | `ViewStyle` | | Outer container; prefer `contentStyle` |

```tsx
<AppPageTemplate avoidKeyboard title={t('profile.title')} contentStyle={{ paddingVertical: Spacing.xl }}>
  {/* … */}
</AppPageTemplate>
```

### `Card`

A rounded surface that groups content. Becomes a button when you pass `onPress`.

**Don't use it** just for a background colour; that is `ThemedView`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| **`children`** | `ReactNode` | | |
| `variant` | `'default' \| 'outlined' \| 'elevated'` | `'default'` | Border / stronger border, no fill / shadow |
| `padding` | `SpacingKey \| false` | `'lg'` | Use `false` for a list of rows; each row pads itself |
| `onPress` | `() => void` | | Makes the whole card tappable |
| `accessibilityLabel` | `string` | | Only used with `onPress`. Replaces what the children announce, so include everything |
| `style` | `ViewStyle` | | |

```tsx
<Card onPress={openOrder} accessibilityLabel={`${order.name}, ${order.status}`}>
  <ThemedText variant="label">{order.name}</ThemedText>
  <ThemedText muted>{order.status}</ThemedText>
</Card>
```

### `ThemedView`

A `View` with the theme background.

**Don't use it** for pure layout; a plain `View` is fine when no colour is involved.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` | `ReactNode` | | |
| `variant` | `'background' \| 'surface'` | `'background'` | |
| `style` | `ViewStyle` | | |

```tsx
<ThemedView variant="surface">{children}</ThemedView>
```

## Text and images

### `ThemedText`

All text. Applies the Poppins font and theme colour, and follows the device's text size up to 1.25×.

**Don't use** React Native's `Text` (ESLint blocks it) or `fontWeight`. To change weight, change `variant` or set
`fontFamily` from `Typography.fontFamily`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| **`children`** | `ReactNode` | | |
| `variant` | `'title' \| 'subtitle' \| 'body' \| 'caption' \| 'label'` | `'body'` | |
| `muted` | `boolean` | `false` | Secondary text colour |
| `numberOfLines` | `number` | | Avoid: text should wrap, not truncate |
| `accessibilityRole` | `AccessibilityRole` | | `'header'` for a title that isn't already one (`AppPageTemplate`, `Dialog` and `BottomSheet` titles are) |
| `accessibilityLiveRegion` | `'none' \| 'polite' \| 'assertive'` | | Android: announce changes, such as an error message |
| `style` | `StyleProp<TextStyle>` | | |

```tsx
<ThemedText variant="subtitle" muted>{t('home.subtitle')}</ThemedText>
```

Text inside a row needs `flexShrink: 1` (or `flex: 1`), or it pushes its neighbours off screen at large text sizes.

### `AppIcon`

The only way to render an icon. Type icon names with `AppIconName`.

**Don't import** `@expo/vector-icons` (ESLint blocks it).

| Prop | Type | Default | Notes |
|---|---|---|---|
| **`name`** or **`customIcon`** | `AppIconName` / `ReactElement` | | Exactly one: an Ionicons name, or your own SVG element |
| `size` | `number` | `24` | |
| `color` | `ColorValue` | theme text | Ignored by `customIcon` |
| `accessibilityLabel` | `string` | | Leave out when a label sits next to the icon |
| `style` | `ViewStyle` | | |

```tsx
<AppIcon name="heart-outline" size={20} color={colors.primary} />
```

### `CustomImage`

An image from a URL, a local file or an SVG component. Also accepts every React Native `ImageProps`.

**Don't use it** for icons; that is `AppIcon`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| **`source`** | `ImageSourcePropType \| React.FC<SvgProps>` | | |
| `accessibilityLabel` | `string` | | What the image shows. Required unless `decorative` |
| `decorative` | `boolean` | `false` | Hides a purely visual image from screen readers |
| `style` | `ImageProps['style']` | | Remote images need a width and height |

```tsx
<CustomImage source={{ uri: user.avatarUrl }} style={styles.avatar} accessibilityLabel={user.name} />
```

## Actions and input

### `Button`

Every labelled action, including text links and back links.

**Don't use it** for an icon with no label. That is a `Pressable` around an `AppIcon`, with an `accessibilityLabel`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| **`title`** | `string` | | |
| **`onPress`** | `() => void` | | |
| `variant` | `'primary' \| 'secondary' \| 'danger' \| 'link'` | `'primary'` | `link` is text only, sized to its label |
| `icon` | `AppIconName` | | Shown before the title |
| `disabled` | `boolean` | `false` | |
| `loading` | `boolean` | `false` | Shows a spinner and blocks presses |
| `accessibilityLabel` | `string` | `title` | Set it when the title is unclear out of context ("Edit") |
| `style` | `ViewStyle` | | |

```tsx
<Button title={t('common.save')} onPress={handleSave} loading={isSaving} />
<Button variant="link" icon="chevron-back" title={t('auth.register.signIn')} onPress={handleGoToLogin} />
```

### `ThemedTextInput`

A text field with a label and an inline error. `secureTextEntry` adds the show/hide eye button by itself.

**Don't use** React Native's `TextInput` (ESLint blocks it) or build your own password toggle.

| Prop | Type | Default | Notes |
|---|---|---|---|
| **`value`** | `string` | | |
| **`onChangeText`** | `(text: string) => void` | | |
| `label` | `string` | | Shown above the field |
| `placeholder` | `string` | | |
| `error` | `string` | | Shown below; turns the border red |
| `secureTextEntry` | `boolean` | `false` | Password field |
| `keyboardType` | `KeyboardTypeOptions` | `'default'` | |
| `autoCapitalize` | `'none' \| 'sentences' \| 'words' \| 'characters'` | `'none'` | |
| `returnKeyType` | `'done' \| 'go' \| 'next' \| 'search' \| 'send'` | | |
| `onSubmitEditing` | `() => void` | | |
| `editable` | `boolean` | `true` | |
| `multiline` | `boolean` | `false` | Taller box that wraps and grows (up to a cap); Return adds a line, so give it its own send button |
| `style` | `StyleProp<ViewStyle>` | | |

```tsx
<ThemedTextInput label={t('auth.login.email')} value={email} onChangeText={setEmail} error={emailError} />
```

### `ThemedToggle`

A settings row: optional icon, label, optional description, and a switch.

**Don't use it** for a choice between two named options; that is `SegmentedControl`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| **`label`** | `string` | | Also the switch's screen-reader name |
| **`value`** | `boolean` | | |
| **`onValueChange`** | `(value: boolean) => void` | | |
| `icon` | `AppIconName` | | |
| `description` | `string` | | |
| `disabled` | `boolean` | `false` | |
| `style` | `ViewStyle` | | |

```tsx
<Card padding={false}>
  <ThemedToggle icon="moon-outline" label={t('settings.darkMode')} value={isDark} onValueChange={toggleTheme} />
</Card>
```

### `SegmentedControl`

Pick exactly one of a few visible options.

**Don't use it** for more than about four options; put a list in a `BottomSheet`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| **`options`** | `SegmentedControlOption<T>[]` | | `{ label, value }` |
| **`value`** | `T` | | |
| **`onChange`** | `(value: T) => void` | | |
| `label` | `string` | | Caption above the row |
| `style` | `ViewStyle` | | |

```tsx
<SegmentedControl options={LANGUAGES} value={language} onChange={changeLanguage} />
```

## Overlays

### `Dialog`

A centred modal that needs an answer: confirmations and short forms.

**Don't use it** for pickers or filters (`BottomSheet`), or for a message that needs no answer (`useToast()`).

| Prop | Type | Default | Notes |
|---|---|---|---|
| **`visible`** | `boolean` | | |
| **`onClose`** | `() => void` | | |
| **`children`** | `ReactNode` | | |
| `title` | `string` | | Adds a header with a close button |
| `closeOnBackdrop` | `boolean` | `true` | |
| `animationType` | `'fade' \| 'slide' \| 'none'` | `'fade'` | |
| `fullScreen` | `boolean` | `false` | |
| `style` | `ViewStyle` | | |

```tsx
<Dialog visible={isConfirming} onClose={cancel} title={t('orders.deleteTitle')}>
  <ThemedText muted>{t('orders.deleteMessage')}</ThemedText>
  <Button variant="danger" title={t('orders.delete')} onPress={handleDelete} />
</Dialog>
```

### `BottomSheet`

A draggable panel from the bottom edge: filters, pickers, action menus.

**Don't use it** for a yes/no question; that is `Dialog`. Render it last, as a sibling of `AppPageTemplate`, so it
covers the whole screen instead of scrolling with the content.

| Prop | Type | Default | Notes |
|---|---|---|---|
| **`visible`** | `boolean` | | |
| **`onClose`** | `() => void` | | |
| **`children`** | `ReactNode` | | |
| `snapPoints` | `(string \| number)[]` | `['50%', '90%']` | |
| `title` | `string` | | Adds a header with a close button |
| `style` | `ViewStyle` | | |

```tsx
<BottomSheet visible={isFilterOpen} onClose={closeFilter} title={t('orders.filter')} snapPoints={['45%']}>
  {/* … */}
</BottomSheet>
```

## Data states

### `PaginatedList`

A list from the API. Shows the loading, error and empty states for you, then loads more on scroll.

**Don't use it** for a handful of fixed items; map them into `Card`s. Put it in `AppPageTemplate scrollable={false}`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| **`data`** | `T[]` | | |
| **`renderItem`** | `ListRenderItem<T>` | | |
| **`keyExtractor`** | `(item: T, index: number) => string` | | |
| **`isLoading`** | `boolean` | | First page |
| `isLoadingMore` | `boolean` | `false` | Next page; shows a footer spinner |
| `isError` | `boolean` | `false` | Replaces the list with `ErrorState` |
| `onRetry` | `() => void` | | |
| `hasMore` | `boolean` | `false` | |
| `onLoadMore` | `() => void` | | |
| `emptyProps` | `Partial<EmptyStateProps>` | | |
| `errorProps` | `Partial<ErrorStateProps>` | | |
| `inverted` | `boolean` | `false` | Newest item at the bottom, for chat; `onLoadMore` then loads older items |
| `horizontal`, `numColumns`, `contentContainerStyle`, `ItemSeparatorComponent`, `ListHeaderComponent`, `style` | as `FlatList` | | Passed through |

```tsx
<PaginatedList
  data={orders}
  renderItem={({ item }) => <OrderRow order={item} />}
  keyExtractor={(item) => item.id}
  isLoading={isLoading}
  isError={isError}
  onRetry={refetch}
  emptyProps={{ title: t('orders.empty') }}
/>
```

### `EmptyState`

An icon, title and optional action for "no data". `PaginatedList` already includes it.

**Don't use it** for a failed request; that is `ErrorState`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| **`title`** | `string` | | |
| `icon` | `AppIconName` | `'file-tray-outline'` | |
| `message` | `string` | | |
| `ctaLabel` | `string` | | Needs `onCta` too |
| `onCta` | `() => void` | | |
| `style` | `ViewStyle` | | |

```tsx
<EmptyState icon="search-outline" title={t('search.empty')} ctaLabel={t('search.clear')} onCta={clearFilters} />
```

### `ErrorState`

An icon, title and retry button for a failed request. `PaginatedList` already includes it.

**Don't use it** for a form error; use `ThemedTextInput`'s `error`, or a toast.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string` | `common.errorTitle` | Translated |
| `message` | `string` | | |
| `icon` | `AppIconName` | `'alert-circle-outline'` | |
| `onRetry` | `() => void` | | The retry button shows only with this |
| `retryLabel` | `string` | `common.retry` | Translated |
| `style` | `ViewStyle` | | |

```tsx
<ErrorState message={error.message} onRetry={refetch} />
```

### `Loader`

A spinner, inline or covering the screen.

**Don't use it** for a submit button (`Button loading`) or a list (`PaginatedList` includes it).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `fullScreen` | `boolean` | `false` | Dark overlay over the whole screen |
| `size` | `'small' \| 'large'` | `'large'` | |
| `color` | `string` | theme primary | |
| `message` | `string` | | |
| `style` | `ViewStyle` | | |

```tsx
<Loader message={t('orders.loading')} />
```

## Design tokens

Import from `@/constants`. ESLint rejects raw colours and `fontWeight` outside `src/constants/`.

| Token | Values |
|---|---|
| `Spacing` | `xs` 4, `sm` 8, `md` 16, `lg` 24, `xl` 32, `xxl` 48 |
| `Radius` | `xs` 4, `sm` 8, `md` 12, `lg` 16, `xl` 24, `full` |
| `Typography.fontSize` | `xs` 12, `sm` 14, `md` 16, `lg` 20, `xl` 24, `xxl` 32 (scaled to the device) |
| `Typography.fontFamily` | `regular`, `medium`, `semiBold`, `bold` |
| `MAX_FONT_SIZE_MULTIPLIER` | `1.25`. The device's text size applies as-is up to this, smaller sizes included; larger ones stop here |

Colours come from `useThemeColors().colors`, never from `Colors` directly:

| Group | Tokens |
|---|---|
| Surfaces | `background`, `surface`, `border`, `overlay`, `shadow` |
| Text | `text`, `textMuted`, `overlayForeground` (text on `overlay`) |
| Actions | `primary`, `secondary`, `danger`, each with a matching `…Foreground` for text on top |
| Status | `success`, `warning`, `danger` |
| Tab bar | `tabBar`, `tabBarBorder`, `tabIconDefault`, `tabIconSelected` |

## Shared hooks

| Hook | Returns | Use it for |
|---|---|---|
| `useThemeColors()` | `colors`, `colorScheme`, `isDark`, `toggleTheme`, `setTheme` | Any colour |
| `useAppTranslation()` | `t`, `i18n`, `language`, `changeLanguage` | All text the user sees |
| `useToast()` | `show({ message, title?, variant?, duration? })`, `hide` | Short feedback. Variants: `success`, `error`, `warning`, `info` |
| `useIsTablet()` | `boolean` | Changing layout on tablets, such as one column to two |
| `useAuthStore()` | `isAuthenticated`, `login`, `logout` | Session state |

Import each from its file, for example `@/hooks/useToast`. Call them from the ViewModel where you can.

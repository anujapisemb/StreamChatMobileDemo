---
name: apply-design-tokens
description: Replace hardcoded colours, spacing, radii, font sizes and font weights with this repo's design tokens, and ask when no token matches. Use for "use our tokens", "remove hardcoded colours/styles", lint errors about raw colours or fontWeight, or pasted styles and hex values from a design. Not for judging whether screens look consistent; that is expo-ui-consistency.
---

# Apply design tokens

Token values are in `docs/COMPONENTS.md` ("Design tokens") and `src/constants/`. Change only the files you were asked
about.

## 1. Find the raw values

`yarn lint` reports raw colours and `fontWeight`. It does not report numbers, so also read the styles for `padding`,
`margin`, `gap`, `borderRadius`, `fontSize`, `lineHeight` and `fontFamily`.

## 2. Map each one

| Raw value | Becomes |
|---|---|
| Colour | `useThemeColors().colors.*`, chosen by **role**, not by matching the hex |
| Padding, margin, gap | `Spacing.*` |
| `borderRadius` | `Radius.*`; a pill is `Radius.full` |
| `fontSize` with a weight | The matching `ThemedText` `variant` |
| `fontWeight` alone | `Typography.fontFamily.*` |
| Shadow colour | `colors.shadow` |

**Choose colours by role.** White text on a primary button is `primaryForeground`, not `surface`, even though both are
`#FFFFFF` in light mode. Check the dark value as well; a wrong role only shows up there.

**Leave these alone:** a circle's `width / 2`, `0`, `1`, `flex` values, hairline borders, icon sizes, the fixed size of
an image, and the Switch's own colours.

## 3. No exact match: ask

Don't round silently and don't add a token silently. List the values with no match and recommend an answer for each:

| Value | Where | Options |
|---|---|---|
| `padding: 20` | `Profile.styles.ts` | `Spacing.lg` 24 (recommended, matches other screens), or `Spacing.md` 16 |
| `#0EA5E9` | info banner | New token `info` in both themes (recommended; needs a dark value), or `primary` |

Recommend a new token only when the value has its own meaning and will be reused. It then needs a light **and** dark
value in `Colors.ts` and a row in `docs/COMPONENTS.md`. Ask for the dark value; don't work one out yourself.

## 4. Check and report

```bash
yarn lint && npx tsc --noEmit && yarn test
```

Look at the screen in light and dark. Report each value as `before → token`, and mark the ones that change how
something looks.

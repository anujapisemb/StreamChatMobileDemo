---
name: create-reusable-component
description: Add a shared UI component to src/components, or extend one with a new prop or variant. Searches the component guide first and decides reuse, extend or create, then adds the export, guide entry and test. Use for "create a reusable/shared component", "add a variant to Button", or when two screens contain the same UI.
---

# Create or extend a shared component

Most requests for a new component turn out to be a prop on an existing one. Prove otherwise before adding a file.

## 1. Search

1. `docs/COMPONENTS.md`: the "Which component do I need?" table, then the entries that come close.
2. `src/features/` and `src/providers/`: the same UI may already be built inside a screen. Search for the concept
   (`Pressable`, `avatar`, `badge`), not the name you have in mind.

## 2. Decide, and get a yes

| Decision | When |
|---|---|
| **Reuse** | An existing component does it. Show how, and stop here |
| **Extend** | Same job, missing an option. Add an optional prop or variant whose default keeps today's behaviour |
| **Create** | A different job, or extending would need props that only make sense together, or change what the component is |
| **Keep it in the feature** | Only one screen needs it and no other is planned. Put it in the feature's folder, not `src/components/` |

Show the user your decision, the closest existing component and why it does or doesn't fit, and the proposed props.
**If it's a close call, ask** and recommend one. Also ask about anything visual the request leaves open, such as sizes,
states or behaviour on press. Wait for a yes before creating or extending.

## 3. Build

Follow "Adding a new component" in `CLAUDE.md`. Things that are easy to miss:

- Reuse prop names already in the guide (`title`, `onPress`, `variant`, `label`, `value`, `onChange`, `icon`, `style`).
- Build from `ThemedText`, `AppIcon` and `Button`, not raw primitives.
- Colours from `useThemeColors()`, the rest from tokens. No match? See the `apply-design-tokens` skill.
- No hardcoded text, including default labels and accessibility labels: use `t('common.…')` in `en.json` and `de.json`.
- Anything pressable has a role, an accessible name, and at least a 44pt touch area (use `hitSlop` if it looks smaller).
- Text can wrap: `minHeight`, not `height`, and `flexShrink: 1` in rows.

Then:

1. Export it from `src/components/index.ts`, with its props type if callers need it.
2. Add or update its entry in `docs/COMPONENTS.md`: when to use it, when not to, every prop with its default, one
   example, and a row in the "Which component do I need?" table. Add a new component to the inventory in `CLAUDE.md`.
3. Add or update `__tests__/components/<Name>.test.tsx`, using `Button.test.tsx` as the template.
4. If it replaces copies inside screens, switch those screens over in the same change.

## 4. Check

```bash
yarn lint && npx tsc --noEmit && yarn test
```

Look at it in light and dark, and at the smallest and largest device text sizes. When extending, also check the screens that already use the
component: nothing should change there.

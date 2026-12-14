---
name: expo-planning
description: Plan a code change in an Expo / React Native app before writing any of it — appetite, affected screens, iOS vs Android, slices. Use when the user describes work still to be done ("add X", "implement Y", a ticket id) rather than work already done. Not for one new screen from a description (create-screen), and not for reviewing a PR.
---

# Planning a change in an Expo app

Repo `CLAUDE.md` wins if it disagrees with anything here.

## 1. Intake — answer before opening a file

1. **The failing moment.** One user, one screen, what goes wrong. If they can
   only name a missing feature, the ticket is unshaped — write no-gos first.
2. **After this ships, what can the user do that they can't today?** Observable
   action, not a component name.
3. **Which surfaces?** iOS phone · iOS tablet · Android phone · Android tablet ·
   Expo web (only if `react-native-web` is actually shipped). Native is never
   free: keyboard, safe area, back gesture, permissions, offline.
4. **Expo Go or dev client?** A native-module change is a different ticket if
   the app is Expo Go-only.
5. **Acceptance as rules + one example each**, with a named check (spec /
   simulator / both platforms).
6. **At least two no-gos.** Pre-existing adjacent mess is a no-go by default.

## 2. How much planning

- **Tier 0** — ≤2 files in one screen triplet, no route/native module/new
  dependency. Bug with a clear repro. Write the failing spec, fix it.
- **Tier 1** — inline plan (slices · riskiest unknown · test per slice ·
  no-gos). 3–10 files in one feature folder.
- **Tier 2** — written plan. Any of: new route/deep link, new native module or
  config plugin, auth/session/SecureStore, >15 files, two platforms that
  disagree, GraphQL/REST contract change.

## 3. Find the surface — three handles

| Handle | Grep | Catches |
|---|---|---|
| Visible string | the label / toast / i18n key | copies of the same screen |
| Symbol | component / viewmodel / service method | call sites, tests |
| Route | `href`, `ROUTE_*`, filename under `app/` | every entry point |

Then: route file → screen triplet → what it injects → who embeds it
(`<Screen` selector / import) → storage keys → permission strings in
`app.json` plugins.

**Duplication sweep.** RN apps grow 3 empty-states and 2 toast helpers.
Grep the concept (`Alert.alert`, `Toast`, `ActivityIndicator`), not one file.

## 4. Sequence

Vertical slice: one API field → one service method → one viewmodel → one
visible control → one spec. Never "all the styles, then all the screens."

Platform split is a slice only when iOS and Android genuinely diverge
(permissions, back handler, keyboard). Otherwise one slice, verify on both.

When the backend isn't ready: put the mock in `src/mocks/` ("Mock data" in
`CLAUDE.md`), never `if (!apiReady)` in the screen. Plan its removal as a slice.

## 5. Stopping test

Ready to code when: every rule has an example + named check · slice 1 is
core/small/novel · unknowns are resolved, spiked, or no-go'd · two search
passes found nothing new · at least two no-gos, one of them hurt.

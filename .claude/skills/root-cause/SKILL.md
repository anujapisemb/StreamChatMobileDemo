---
name: root-cause
description: Prove the cause before editing. Use when a fix showed no visible change, a RN layout/keyboard/safe-area bug is unproven, or before retrying any failed approach.
---

# /root-cause — one verified edit

Past sessions stack `padding` → `margin` → `absolute` → `!important`-equivalent
hacks because the first guess was never measured. This protocol is one edit.

## Iron rules

1. **No edits until Phase 2 is complete.**
2. **One hypothesis**, backed by observed evidence.
3. **Failed attempt is fully reverted** before the next.
4. **Max 3 edit attempts.** Then stop and show the evidence.

## Phase 1 — Observe

- **Layout / keyboard / safe area:** run the screen on the **failing
  platform** (iOS and Android disagree). Screenshot. Read layout via
  `onLayout` log or Flipper/React Native DevTools bounds — eyeballing is
  not measurement. Keyboard bugs that look fine with the software keyboard
  dismissed are not verified.
- **JS / crash:** focused spec or Metro stack. Capture the actual redbox /
  LogBox text.
- **Native / permissions:** the deny path, not just the allow path.
  `npx expo run:ios` / `run:android` if Expo Go cannot see the module.

## Phase 2 — Trace

For layout: which style wins (parent flex, SafeArea edges, KeyboardAvoiding
behavior, absolute siblings). For logic: the actual call path to the
divergence.

Then one message: **the hypothesis, the evidence, the one minimal edit,
the files.** Below ~90% confidence → inspect more, don't edit.

## Phase 3 — Edit once, re-observe identically

Same simulator, same keyboard state, same font scale. Fixed → report cause +
diff + evidence. Still broken → `git checkout -- <files>`, log what was
disproved, back to Phase 2.

## Tripwires (RN)

- Don't remove `flex: 1` from a screen root to "fix" a gap — it usually
  collapses the KeyboardAvoidingView.
- Don't set `softwareKeyboardLayoutMode: 'resize'` vs `pan` in `app.json`
  as a first resort; it changes every screen.
- Don't "fix" Android by copying the iOS `behavior="padding"` blindly.

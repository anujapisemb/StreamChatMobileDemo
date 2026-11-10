---
name: expo-ui-consistency
description: Review Expo / React Native UI for visual consistency across screens — CTA size, spacing, typography, safe area, keyboard, empty states. Use when reviewing or QA-ing a visual or responsive change.
---

# Expo UI consistency

Compare against **sibling screens in this app**, not against an ideal design
system the repo doesn't have.

## Check

- CTA height, corner radius, label size, placement (footer vs inline)
- Horizontal padding of screen edges (safe area, not a magic `20`)
- Header structure (stack header vs custom)
- Empty / error / loading — same spinner, same empty copy pattern
- Icon size and stroke width in the same region
- Modal / sheet grabber, height, dismiss
- Touch spacing (~44pt), no overlapping hit targets

## Platforms

A screen that looks correct on iOS and clips the CTA on Android (or the
reverse) is a finding. Keyboard open is a separate state — check it.

## How

Run the screen via **run-expo** at ~375 on both simulators. Read styles
from `*.styles.ts` / theme tokens rather than guessing hex from a
screenshot. Prefer reusing an existing button/empty-state component over
tweaking padding on this one screen.

## Output

1. Inconsistencies (screen A vs screen B, with the style token/file)
2. Minimal fix
3. Do not propose a redesign unless asked

# Repo metrics

Regenerate: `bash .claude/scripts/measure.sh`

Baseline 2026-11-10. These exist so `CLAUDE.md`
and skills can describe the codebase without embedding figures nobody can
re-derive.

## Migration ratchets — should only go down

| Metric | Value | Command |
|---|---:|---|
| Hex colors outside theme files | 6 | see `measure.sh` |
| `Dimensions.get` call sites | 3 | see `measure.sh` |
| `AsyncStorage` files | 1 | see `measure.sh` |
| `console.log` (non-test) | 0 | see `measure.sh` |
| `View`/`Text` with `onPress` | 0 | see `measure.sh` |

## Accessibility / testing

| Metric | Value | Command |
|---|---:|---|
| `Pressable`/`Touchable*` without `accessibilityRole` | 5 | see `measure.sh` |
| `Image` without label / `accessible={false}` | 0 | see `measure.sh` |
| Test files | 1 | see `measure.sh` |

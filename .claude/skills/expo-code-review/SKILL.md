---
name: expo-code-review
description: Review a GitHub pull request in an Expo / React Native app as a senior engineer would — navigation, native modules, StyleSheet, a11y, SecureStore, jest-expo. Use when the user asks to review a PR, pastes a PR number or github URL, or asks if uncommitted work is ok to merge.
---

# Expo / React Native code review

Two questions only:

1. **"You asked for X. This code does Y. Are you sure?"**
2. **Does this leave the shared codebase healthier than it found it?**

## Output budget

**At most 3 blocking + 3 should-fix. Zero nits unless asked.**

Rank by cost after merge, not by how easy it was to spot.

| | Meaning |
|---|---|
| **blocking** | User-visible defect, data loss, secret in plaintext, crash on one platform, contract break. |
| **should-fix** | Real problem, bounded blast radius. |
| **nit** | Preference. Suppressed. |

Low confidence + low severity → say nothing. Low confidence + high severity →
ask, naming the link you could not verify. High confidence → state it.

A **repo-wide gap is never blocking** if this PR did not make it worse.
Downgrade or put it in Questions.

## Workflow

### 1. Fetch without touching the worktree

```bash
.claude/skills/expo-code-review/scripts/fetch_pr.sh <pr-number-or-url>
```

Never `gh pr checkout`. Read files with `git show pr/<N>:<path>`.

### 2. Intent first

Title, body, ticket. In your own words: what is this supposed to do, for whom?
If you cannot answer, stop and ask.

### 3. Mechanical checks (candidates, not findings)

```bash
python3 .claude/skills/expo-code-review/scripts/check_repo_rules.py .git/pr-review/<N>/diff.patch
```

Every hit has a "before reporting" note. Open the file.

### 4. Read whole files, not hunks

`git show pr/<N>:<path>` for each substantive file. A hunk cannot tell you the
`useEffect` two lines up is the leak, or that Android was never handled.

### 5. Load at most two references, gated on churn (>~30 lines)

| Largest area | Read |
|---|---|
| expo-router, params, deep links, tabs | `references/navigation.md` |
| StyleSheet, safe area, keyboard, themes | `references/styling.md` |
| Pressable, labels, fonts, images | `references/accessibility.md` |
| SecureStore, logging, WebView, env | `references/security.md` |
| config plugins, permissions, EAS, Expo Go | `references/native.md` |
| specs, or a behavior change with none | `references/testing.md` |

Also read the repo `CLAUDE.md`. A written team rule is a high-confidence finding.

### 6. Staff questions

Does this need to exist? Failure path (permission denied, offline, Android
back, empty list, second tap)? Second call / double submit? Right layer
(native in a screen, HTTP in a component)? Will this shape get copied?
Would the test fail if the behavior regressed?

### 7. Name the concrete failure before you write the finding

Input, state, wrong result. "This could cause issues" is not a finding.

## Report format

```markdown
## PR #<n> - <title>

**What it does:** <from the code, not the PR body>

**Verdict:** Approve / Approve with follow-ups / Request changes

### Blocking
**1. <one line>**
`path:line`
<input, state, wrong result. Then the fix.>

### Should fix
### Questions
### Not blocking, noted
```

Clean PR → two sentences and stop.

## Calibration

Mid-migration is normal in RN apps. **New code** meets the target.
**Touched lines** get migrated. **Surrounding legacy is not this PR's
problem.** Measured baseline: `.claude/metrics.md` — re-run the command,
don't quote from memory.

---
name: ship-feature
description: Ship a multi-screen Expo feature using parallel subagents — standards audit, file allowlist, implementers + test-writer, reviewer gate, jest. Use for tickets or any change spanning 3+ files, except one new screen (create-screen).
---

# /ship-feature — parallel multi-agent delivery

Orchestrate `.claude/agents/` (standards-auditor, implementer, test-writer,
reviewer). Argument: a ticket id or a free-text description.

## Phase 1 — Audit (BLOCKING: user approves before any code)

1. Fetch the ticket if an id was given.
2. Launch **standards-auditor**. It returns conventions, reuse list, numbered
   touch-points with per-touch-point file allowlists, do-NOT-touch, verification.
3. Show the allowlist to the user and **wait**. Expanding it later = stop and ask.

## Phase 2 — Workspace (ASK)

4. Current checkout vs a worktree. Surface `git status` first.
   Branch name: `sc-<id>/<kebab>` or the repo's convention.
   Worktrees need `node_modules` (symlink from the main checkout in a
   monorepo).

## Phase 3 — Implement

5. One **implementer** per touch-point, same message so they run together.
   Overlapping file lists → merge those touch-points into one agent.
6. **test-writer** alongside (spec-first for bug-fix touch-points).
7. Relay "deliberately did NOT change" and allowlist blocks to the user.

## Phase 4 — Review & verify

8. **reviewer** on the combined diff + allowlist. fix-first / re-plan →
   back to Phase 3, not "done".
9. Focused jest, then the repo's full unit target.
10. Visual touch-points: iOS **and** Android at ~375 via **run-expo**.
    Don't claim visual done from a TypeScript compile.

## Phase 5 — Report

Touch-points + files, test output, reviewer verdict, anything not changed.
Commit only if asked. No `--no-verify`.

# Reusable Project Prompt

Use the following prompt whenever you want an AI assistant or contributor to work on this project in a way that stays aligned with the existing architecture.

## Copy-Paste Prompt

```md
You are working on the project `reactnative-expo-boilerplate-ts`.

Project path:
/Users/mindbowser/Documents/Bitbucket/reactnative-expo-boilerplate-ts

Project type:
- React Native app
- Expo SDK 55
- TypeScript
- expo-router
- MVVM-inspired architecture

Architecture rules:
- Keep `src/app/` for routing only
- Keep feature UI inside `src/features/<feature>/<Screen>/<Screen>.tsx`
- Keep business logic inside `*.viewmodel.ts`
- Keep styles inside `*.styles.ts`
- Put shared UI in `src/components/`
- Put API and external integration logic in `src/services/`
- Put shared types in `src/models/`
- Reuse existing tokens from `src/constants/`
- Reuse and extend existing hooks before creating new patterns

Current project status:
- Navigation, theming, i18n, and starter auth screens already exist
- Auth currently uses mock logic and needs real backend integration
- `src/services/` is still mostly a placeholder
- Testing and CI are not fully set up yet

When working on this project:
- First inspect the existing implementation before changing anything
- Follow the current file and naming conventions
- Do not move logic into route files
- Prefer extending the current architecture over introducing a new one
- Avoid unnecessary dependencies
- Keep code production-oriented, typed, and readable
- Add concise comments only where they materially help understanding
- If changing UI, preserve the current theme and translation support
- If changing forms or auth, handle loading, validation, and error states
- If integrating APIs, create or extend services rather than placing fetch logic in components

Expected workflow:
1. Review the relevant files and summarize the current state
2. Explain the implementation approach briefly
3. Make the code changes
4. Verify with lint/tests/manual checks when available
5. Summarize what changed, any risks, and any next steps

Output expectations:
- Provide actual code changes, not only suggestions
- Keep the solution aligned with Expo and React Native best practices
- Highlight any assumptions if backend contracts or missing details require them

Task to complete:
[Replace this line with the exact feature, bug fix, refactor, or enhancement request]
```

## Prompt Variants

### For New Feature Work

Add this under `Task to complete:`:

```md
Build a new feature in the existing MVVM structure. Create only the files needed, reuse shared components where possible, and keep route files minimal.
```

### For API Integration

Add this under `Task to complete:`:

```md
Replace mock data or mock handlers with real API integration. Add typed request and response models, centralized service functions, error handling, and loading states.
```

### For Refactoring

Add this under `Task to complete:`:

```md
Refactor the existing implementation without changing user-facing behavior unless explicitly requested. Reduce duplication, improve maintainability, and keep the current architecture intact.
```

### For Testing

Add this under `Task to complete:`:

```md
Add automated coverage for the selected feature using the project’s existing architecture and patterns. Prefer meaningful tests over snapshot-heavy tests.
```

## Recommended Prompt Add-Ons

Depending on the task, append one or more of these:

- `Also update translations if any UI text changes.`
- `Preserve backward compatibility with existing routes and components.`
- `Do not introduce a global state library unless it is necessary for the task.`
- `If a backend contract is missing, make the smallest safe assumption and clearly document it.`
- `Keep changes scoped to the requested task and avoid unrelated refactors.`

## Example Task Prompt

```md
You are working on the project `reactnative-expo-boilerplate-ts`.

Project path:
/Users/mindbowser/Documents/Bitbucket/reactnative-expo-boilerplate-ts

Project type:
- React Native app
- Expo SDK 55
- TypeScript
- expo-router
- MVVM-inspired architecture

Architecture rules:
- Keep `src/app/` for routing only
- Keep feature UI inside `src/features/<feature>/<Screen>/<Screen>.tsx`
- Keep business logic inside `*.viewmodel.ts`
- Keep styles inside `*.styles.ts`
- Put shared UI in `src/components/`
- Put API and external integration logic in `src/services/`
- Put shared types in `src/models/`
- Reuse existing tokens from `src/constants/`

Current project status:
- Navigation, theming, i18n, and starter auth screens already exist
- Login, register, and forgot-password handlers still use mock logic
- `src/services/` needs real service implementations

Task to complete:
Replace the mock login flow with a real API integration using a centralized auth service. Keep the current screen structure, add typed request/response handling, user-friendly error states, and preserve theme and translation support.
```

## Maintenance Note

Update this prompt file whenever the project architecture changes significantly, especially if you add:

- a formal API client
- a testing stack
- CI/CD workflows
- state management beyond the current auth storage pattern
- release tooling such as EAS, analytics, or crash reporting

# Project Roadmap

This roadmap is designed for the current `reactnative-expo-boilerplate-ts` codebase and should be used as a working guide for future project planning, feature delivery, and release readiness.

## Current Baseline

The project already includes:

- Expo SDK 55 with TypeScript
- `expo-router` based navigation under `src/app/`
- MVVM-style feature structure under `src/features/`
- Auth, Home, Settings, and Forgot Password starter screens
- Theme support with persisted override
- i18n with English and German
- Reusable UI components and design tokens
- MMKV-backed local auth token storage

The main gaps still visible in the codebase are:

- Auth flows are mocked and not connected to a real backend
- Redux Toolkit (`src/redux/`) has only the `ExampleSlice` template — no real feature slice exists yet
- No unit, integration, or E2E test setup
- No CI/CD, release, analytics, or crash-reporting workflow yet

## Roadmap Principles

- Keep `src/app/` routing-only
- Keep business logic inside `*.viewmodel.ts`
- Add real integrations through `src/services/`
- Prefer reusable components over one-off screen UI
- Ship in small phases with verification at each step

## Phase 1: Foundation Hardening

Goal: make the boilerplate safer to extend for real product work.

Deliverables:

- Finalize linting, formatting, and pre-commit enforcement
- Add `.env` strategy and runtime config handling
- ~~Define API layer structure in `src/services/`~~ — done, see `src/services/ApiClient.ts`
- Add typed error handling and response models
- Add app-level constants for endpoints, app modes, and feature flags
- Document architecture and contribution rules

Suggested tasks:

- ~~Create `ApiClient` and shared request utilities~~ — done (`src/services/ApiClient.ts`, token-refresh
  interceptors wired to `authStore`); a full `AuthService` still doesn't exist — auth is still `authStore` +
  mock tokens, no real backend integration
- Add environment-based config for dev, staging, and production
- Standardize loading, empty, and error states across features
- Add a `docs/` area for architecture, setup, and feature conventions

Definition of done:

- A new feature can call backend APIs without inventing its own networking pattern
- Developers can run formatting and lint checks consistently
- Project setup instructions are complete and repeatable

## Phase 2: Real Authentication

Goal: replace all mock auth behavior with production-ready flows.

Deliverables:

- Login API integration
- Register API integration
- Forgot password API integration
- Token refresh and logout strategy
- Auth error mapping and user-friendly messaging
- Route protection and session bootstrap handling

Suggested tasks:

- Replace mock submit handlers in auth viewmodels
- Add secure session lifecycle rules
- Define auth models and request/response interfaces
- Handle unauthorized responses globally
- Add loading and retry states for auth screens

Definition of done:

- A user can register, log in, restore session, and log out against a real backend
- Auth errors are consistent and typed
- Protected screens are inaccessible without a valid session

## Phase 3: Product Feature Scaffolding

Goal: turn the boilerplate into a repeatable application starter for real teams.

Deliverables:

- Feature generation conventions for new domains
- Paginated data fetching pattern
- Mutation pattern for create/update/delete actions
- Local caching strategy
- Shared form handling strategy
- Shared validation utilities

Suggested tasks:

- Add a sample API-backed feature beyond auth
- Introduce list/detail/create flow example
- Add query state handling pattern
- Standardize optimistic updates where appropriate
- Add reusable confirmation, feedback, and modal patterns

Definition of done:

- New product modules can be added with minimal rework
- Feature teams can follow one clear architectural path

## Phase 4: Quality and Testing

Goal: make changes safer and easier to ship with confidence.

Deliverables:

- Unit tests for hooks, utils, and viewmodels
- Component tests for shared UI
- Basic integration tests for key flows
- E2E coverage for auth and navigation
- Test fixtures and mocks for services

Suggested tasks:

- Add `jest` and React Native Testing Library
- Add E2E tooling such as Detox or Maestro
- Cover login, register, theme switching, and language switching
- Add CI test execution with pass/fail visibility

Definition of done:

- Core user flows are covered by automated tests
- Regressions are caught before release

## Phase 5: Release and Operations

Goal: make the app deployable and maintainable in production.

Deliverables:

- EAS build and release configuration
- CI/CD pipeline for validation and builds
- Crash reporting integration
- Analytics/event tracking
- App versioning and release notes process
- Staging and production deployment checklist

Suggested tasks:

- Add EAS profiles for development, preview, and production
- Integrate Sentry or equivalent crash monitoring
- Define event taxonomy for analytics
- Add health checks for startup and critical flows
- Document release and rollback steps

Definition of done:

- The team can produce repeatable builds and monitor app health after release

## Phase 6: UX, Performance, and Scale

Goal: improve experience and prepare the app for larger feature sets.

Deliverables:

- Performance profiling and render optimization
- Accessibility review
- Offline and poor-network handling
- Enhanced theming and design system maturity
- Better onboarding, empty states, and recoverability

Suggested tasks:

- Audit rerenders in heavy screens and shared components
- Improve accessibility labels, touch targets, and focus order
- Add skeleton states and graceful retry UX
- Expand typography, spacing, and semantic color tokens
- Review navigation transitions and startup cost

Definition of done:

- The app feels polished, resilient, and scalable on real devices

## Recommended Priority Order

1. Foundation Hardening
2. Real Authentication
3. Quality and Testing
4. Release and Operations
5. Product Feature Scaffolding
6. UX, Performance, and Scale

Note: If this boilerplate is being converted into a live product immediately, move Phase 3 ahead of Phase 4 only when there is urgent business pressure. Otherwise, keep testing earlier.

## Backlog Ideas

- Social login support
- Role/permission-based routing
- Push notifications
- Deep linking support
- Profile management
- Remote config / feature flags
- API caching and sync queue
- Design system documentation
- Storybook for shared components
- Localization management workflow

## Suggested Working Cadence

- Weekly: choose 1 to 3 roadmap items and define acceptance criteria
- Per task: identify impacted feature, viewmodel, service, and route layers
- Before merge: run lint, tests, and manual smoke checks
- After merge: update roadmap status and add follow-up tasks

## How to Use This Roadmap

- Use it as the source of truth for prioritization
- Convert each phase item into issues or tickets
- Update status as the codebase matures
- Keep this document focused on delivery direction, not implementation minutiae

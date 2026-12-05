# Testing

Load if specs churn, or a behavior change ships with none.

- **jest-expo + RNTL.** `render` / `renderHook` from
  `@testing-library/react-native`. Prefer `userEvent` / `fireEvent` +
  queries (`getByRole`, `getByText`, `getByLabelText`) over
  `getByTestId` unless there is no accessible name.
- **Viewmodel tests.** If the screen is a dumb view + `useViewModel()`,
  the failing regression spec belongs on the viewmodel. Don't mount the
  whole screen to assert a `router.replace` call.
- **Mock expo-router once.** A shared `mockExpoRouterModule` (jest module
  factory) beats ad-hoc `jest.mock('expo-router')` in every file. Reset
  in `afterEach`.
- **Fake timers.** Carousels, debounce, OTP resend: `jest.useFakeTimers()`
  + `act`. Always `useRealTimers()` in `afterEach`.
- **Dates.** Specs must pass under `TZ=UTC` — CI often isn't your laptop.
- **Don't snapshot the whole tree** (`toJSON()`). They churn on theme and
  catch nothing. Snapshot a pure formatter if you must.
- **Native modules.** Mock `SecureStore`, camera, biometrics at the
  service boundary. A spec that requires a simulator is an e2e, not a unit.
- **A behavior change with zero specs** is a should-fix. A bug fix without
  a regression spec is a should-fix (blocking if CLAUDE.md says spec-first).
- **Would this test fail if the bug came back?** If it asserts
  `toBeTruthy()` on the hook result, it would not. That's not coverage.

# Navigation (expo-router)

Load only if the PR's route/navigation churn is the largest area.

- **File routes are the API.** A new screen without a file under `app/` (or
  `src/app/`) is unreachable. A file without a screen behind it is a blank
  route. Thin re-export from the route file; logic stays in `screens/`.
- **`router.push` vs `replace` vs `dismiss`.** Auth → home is `replace` (no
  back to login). Modal close is `dismiss` / `back`, not `push` of the
  previous route. Wrong choice is a trap the user cannot leave.
- **Params are strings.** `useLocalSearchParams()` will not give you a
  number or boolean. Parse once at the destination; validate missing params
  (deep link with no `id` → not a crash).
- **Href constants.** String literals at the call site 404 silently when the
  file is renamed. If the repo has `ROUTE_PATHS` / a typed `Href` map, new
  code uses it.
- **Tabs vs stack.** A screen listed in both a tab layout and a stack is
  two instances, two states. Check `_layout.tsx` before adding a route.
- **Deep links / `expo-linking`.** New schemes belong in `app.json`
  `scheme` + associated domains. An unvalidated incoming URL that deep-links
  into a PHI screen is a security finding — see `security.md`.
- **Android back.** Hardware back on a modal or wizard must not dump the
  user out of the app or skip a save. `BackHandler` / `router.canGoBack()`.
- **Auth gates.** `Redirect` in a layout is the usual pattern. A screen that
  fetches as if logged-in before the gate runs will 401-flash. Don't put
  side effects in a route that the layout is about to replace.

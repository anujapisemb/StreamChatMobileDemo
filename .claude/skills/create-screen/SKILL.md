---
name: create-screen
description: Build one new screen from a written prompt or brief in this Expo app. Asks about everything the prompt leaves open, maps each element to an existing component, then builds the MVVM files, route, en/de copy and test. Use for "create/build/add a … screen" or a designer's screen description. For several screens or a ticket, use ship-feature. To review an existing screen, use expo-ui-consistency.
---

# Create a screen

`CLAUDE.md` has the rules and `docs/COMPONENTS.md` has the components. This skill is the order to apply them in.

**Two stops.** Write no code until the user has answered your questions (step 2) and approved the reuse map (step 3).
You can send both in one message when the open questions don't affect the map. Skip the questions only when nothing is
open; never skip the map.

## 1. Read

- `docs/COMPONENTS.md` and "Component Reuse Policy" in `CLAUDE.md`.
- One existing feature of the same kind: `auth/Login` for a form, `home/Home` for content cards, `settings/Settings`
  for rows. These are demo screens: if the user asks for one of them, rebuild it in the same folder and route.
- `src/i18n/en.json`, for copy and namespaces that already exist.

## 2. Fill in the brief, and ask about every gap

Work out each line from the prompt. Anything you can't point to in the prompt or the code is **open**: ask.

| Line | What you need |
|---|---|
| Purpose | Who uses it, and the one thing they do here |
| Name and place | Feature folder (`src/features/<domain>/<Feature>/`), and the route: `(auth)`, `(tabs)`, or a new group. Is it a new tab? How do users get here, and where do they go next? |
| Sections | What is on the screen, top to bottom |
| Data | From the API (which endpoint and fields?), from local storage, or fixed. No API yet: mock data, if the prompt says so or the user agrees. Ask for the fields and a few example rows |
| States | Loading, empty, error, and success after an action |
| Actions | What every button, link and row does, and which need confirmation |
| Validation | Rules and message for each field |
| Copy | Exact English text, and German. If there is no German, offer a draft and mark it for review. How dates, times and amounts are written |
| Tablet | Same single column (the default), or a different layout |

Ask in **one message**, most important first, each with a recommended answer so the user can reply "yes to all". Use the
question tool if there is one. Don't ask what the code or `CLAUDE.md` already answers.

Never invent an endpoint, a field, a price, a legal line or a colour. If the user says "you decide", choose the
simplest option and list it as a decision in your final message.

## 3. Show the reuse map, and wait for a yes

| Element | Component | Reuse / extend / create |
|---|---|---|
| Email field | `ThemedTextInput` | Reuse |
| … | | |

- **Extend:** name the prop or variant you would add, and who else benefits.
- **Create:** say why each close match doesn't fit, then follow the `create-reusable-component` skill.

List the files you will add or change, too.

## 4. Build

Follow "Building a screen from a design or prompt" and "Non-negotiable rules" in `CLAUDE.md`. In short:

1. Copy in `en.json` **and** `de.json`, under the feature's namespace.
2. `<Feature>.viewmodel.ts` (all state and logic), `.styles.ts` (layout), `.tsx` (view only), `index.ts` (exports the
   view only).
3. API data: copy `ExampleSlice` and `useExampleData`, and call the published client's function for the endpoint. Use
   `ApiClient` only if the package lacks it, and say so. Register the slice in `store.ts` and `createTestStore`.
   **Mock data:** follow "Mock data" in `CLAUDE.md`. Everything made up goes in `src/mocks/<resource>.mock.ts`, and the
   slice or ViewModel calls it where the API call will go.
4. A thin route file in `src/app/`.
5. A ViewModel test in `__tests__/features/<domain>/`, covering validation, the happy path and navigation.

If something new turns out to be unclear while building, stop and ask.

## 5. Check

```bash
yarn lint && npx tsc --noEmit && yarn test
```

Then look at it with the `run-expo` skill: light, dark, German, and the smallest and largest device text sizes
(relaunch after each change). If you could not run the app, or only checked one platform, say so.

## 6. Report

Files added, components reused, anything extended or created, every mock used and the API call that replaces it, decisions you made for the user, and what you did not
check.

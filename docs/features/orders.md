# My orders

| | |
|---|---|
| **Module ID** | None: not in the `docs/boilerplate-plan.html` catalog |
| **Branch** | `feature/my-orders` |
| **Group** | Selectable |
| **Status** | Partial: mock data, no API yet |
| **Depends on** | F0 only |
| **Feature flag** | None, by request, so the tab is visible straight away |

## Overview
An "Orders" tab where a signed-in user checks the status of their orders and filters them by All, Active (on the way)
or Delivered. Cancelled orders appear only under All. Orders are not tappable yet.

## Why it's in this group
Only apps that sell something need it.

## Dependencies & setup
No packages, native config or env keys. Totals are always in euros.

**Connecting the API:** in `src/redux/reducer/OrdersSlice/index.ts`, replace `mockListOrders` with the real call, then
delete `src/mocks/orders.mock.ts`. The three tests that mock it must mock the new call instead.

## Registry / wiring
There is no module registry yet, so these shared files each have a small addition to undo when removing the feature:
- `src/app/(tabs)/_layout.tsx`: the tab
- `src/redux/app/store.ts` and `__tests__/utils/test-utils.tsx`: the reducer
- `src/i18n/en.json` and `de.json`: the `orders` namespace
- `src/models/index.ts`: `Order` and `OrderStatus`

## Testing notes
Covered: filters, sort order, empty text per filter, failure and retry, language change, and clearing the orders on
sign-out, including a response that arrives late.

## Related files
- `src/features/orders/MyOrders/`
- `src/app/(tabs)/orders/index.tsx`
- `src/redux/reducer/OrdersSlice/index.ts`, `src/hooks/useOrders.ts`
- `src/mocks/orders.mock.ts`
- `src/utils/format.ts` (shared date and euro formatting)

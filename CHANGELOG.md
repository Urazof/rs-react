# Decision log — Mini-shop (Task 3)

## 2026-12-26 — State library

- **Did:** Chose the state library; no code written yet.
- **Options considered:** Redux Toolkit vs Zustand. Criteria: structure vs boilerplate, selective subscriptions, immutability model, persistence middleware, store testing/reset. Reading: `docs/state-management.md` (Theory, Questions to weigh). Reminded that the choice pairs with the query library in Task 4 (RTK Query / TanStack Query).
- **Decision & justification:** Redux Toolkit — the student notes the task is simple enough for Zustand, but picked Redux because it is more popular and widely used.
- **Concepts explained:** Selective subscription via `useSelector` vs `useStore(selector)`.
- **TODO:** Store shape / slices.

## 2026-12-26 — Store shape / slices

- **Did:** Chose the store shape; no code written yet.
- **Options considered:** One slice vs separate products/cart slices; cart item as product copy vs id + quantity; totals stored vs derived. Criteria: server data vs client state, consistency after price changes, selectors each component needs. Reading: `docs/state-management.md` (Redux Toolkit path).
- **Decision & justification:** Two slices, `products` and `cart`, because server data and client state have different lifecycles. Cart item is `{ id, quantity }` with no product copy, so price always comes from `products` and the cart stays consistent when a price changes. Count and total are not stored: they are derived, otherwise they could drift from the source data. Planned selectors: `selectCartCount` (sum of quantities), `selectCartTotal` (sum of price × quantity, via `createSelector`), `selectQuantityById(id)`.
- **Concepts explained:** Derived state and memoized selectors (`createSelector`).
- **TODO:** Handle cart items whose product is not loaded; Context vs store (theme); persistence approach.

## 2026-12-28 — Selector details: missing products, quantity selector, money

- **Did:** Refined selector decisions; no code written yet.
- **Options considered:** Missing product in `products` (skip vs loading state); `selectQuantityById` as a factory vs a plain selector; rounding at calculation vs at display. Criteria: correctness of the shown total, selector re-creation per render, float error accumulation.
- **Decision & justification:** Cart items whose product is not in `products` are skipped in the total, and an incomplete total is never shown as a real one. `createSelector` is used only for `selectCartTotal`. Money is computed in cents with `Math.round(price * 100)` at calculation time, not at display, because rounding at display lets the error accumulate.
- **Concepts explained:** Selector factories vs plain selectors; floating-point error in sums.
- **TODO:** Context vs store (theme vs cart) rationale; persistence approach.

## 2026-12-28 — Context vs store (theme vs cart)

- **Did:** Chose where theme and cart live; no code written yet.
- **Options considered:** Theme and cart each in Context or in the store. Criteria: how often the value changes, how many components read it, no selective subscription in Context. Reading: `docs/context-api.md` (Understanding Context API).
- **Decision & justification:** Theme in Context: it changes rarely (only on the toggle click) and has two readers, the provider that sets `data-theme` on `<html>` in `useEffect` and the toggle button, so re-rendering all consumers costs almost nothing. Cart in the store (Redux Toolkit): it changes on every add and each component reads its own slice (product card reads its quantity, summary reads total and count); the store subscribes selectively, so only components whose slice changed re-render.
- **Concepts explained:** Context has no selective subscription; every consumer re-renders on any value change.
- **TODO:** For the Feature 6 text, add what would re-render if the cart lived in Context; persistence approach.

## 2026-12-28 — Cart persistence approach

- **Did:** Chose the persistence approach; no code written yet.
- **Options considered:** Library (`redux-persist`) vs own `store.subscribe` writing to `localStorage` vs a custom sync hook. Criteria: where the sync logic lives, rehydration on load, what is saved, testability. Reading: `docs/state-management.md`.
- **Decision & justification:** Own `store.subscribe` writing to `localStorage`. The logic is about 20 lines next to the store and can be tested as a plain function, while `redux-persist` is a big dependency for one field. Rehydration goes through `preloadedState` before the first render, so there is no flash of an empty cart (a hook would restore it after the first render). Only `cart` is saved, not the whole store: it holds only ids and quantities, never prices, so stale prices cannot end up in `localStorage`. Tests: (1) write: `dispatch(itemAdded(5))` puts `{"5":1}` into `localStorage`; (2) read: a value written beforehand ends up in the state when the store is created.
- **Concepts explained:** `preloadedState`; `store.subscribe` fires after every dispatch.
- **TODO:** Cart shape is `{ id: quantity }` here but `{ id, quantity }` in the shape entry — confirm which one; handle corrupted `localStorage` data; avoid writing on dispatches that do not touch the cart.

## 2026-12-28 — Cart shape confirmed, rehydration validation, test split

- **Did:** Confirmed the cart shape and the validation rules; no code written yet.
- **Options considered:** Cart as array of `{ id, quantity }` vs dictionary id → quantity. Unit vs E2E responsibilities. Criteria: lookup by id, `localStorage` format, what each test level proves. Reading: `docs/README.md` (Vitest / RTL / Playwright).
- **Decision & justification:** The cart is a dictionary id → quantity (this supersedes the `{ id, quantity }` wording in the store shape entry). On reading from `localStorage`, keys are converted with `Number(key)` and checked to be integers greater than zero, wrapped in `try/catch` with a shape check; on failure the cart starts empty. Unit tests cover logic and edge cases (money, garbage in `localStorage`, loading states). E2E checks that the pieces work together in a real browser and does not repeat every logic branch.
- **Concepts explained:** `JSON.parse` turns object keys into strings.
- **TODO:** Router decision; E2E scope, structure and network handling (stub vs real API); skip writes when `state.cart` did not change.

## 2026-12-28 — Cart slice (student-written) reviewed

- **Did:** Student wrote `src/store/cartSlice.ts` (`itemAdded`, `itemRemoved`, `quantityChanged`, `selectQuantityById`, `selectQuantities`, `selectCartCount`) and `cartSlice.test.ts`. Reviewed: 17 tests pass, `pnpm lint` and `pnpm format` clean. State is `{ quantities: Record<number, number> }`.
- **Options considered:** Not applicable to this step; the shape follows the logged store-shape decision.
- **Decision & justification:** Student added a `MAX_QUANTITY = 99` cap on their own, so that an absurd quantity cannot be entered. Tests were then changed to check same-reference results (`toBe(state)`) for no-op actions; all 35 tests pass.
- **Concepts explained:** Immer lets reducers "mutate" a draft safely; a no-op reducer keeps the same state reference.
- **TODO:** Apply the same `MAX_QUANTITY` cap when reading from `localStorage`.

## 2026-12-28 — Products slice and total selectors (student-written) reviewed

- **Did:** Student wrote `src/api/products.ts`, `productsSlice.ts` (`items` dictionary + `ids` order, status `'idle' | 'loading' | 'succeeded' | 'failed'`, `loadProducts` thunk with `signal`) and `selectors.ts` (`selectCartTotalCents` via `createSelector`, in cents). After review added `selectDisplayTotalCents`, which returns `null` unless the status is `'succeeded'`, and made `rejected` ignore aborted requests (`action.meta.aborted`). 40 tests pass; lint, format and `tsc` clean.
- **Options considered:** Where the "do not show an incomplete total" check lives: in a selector (`null` until loaded) vs in the component. Criteria: one place for the rule, testability.
- **Decision & justification:** The check lives in `selectDisplayTotalCents`, so components cannot forget it. An aborted request is not a failure: the status stays as it was.
- **Concepts explained:** `action.meta.aborted` in `createAsyncThunk`; `as Product[]` is an unchecked assumption about the API response.
- **TODO:** Store with `preloadedState` and the write subscription.

## 2026-12-28 — Store, persistence and abort handling (student-written) reviewed

- **Did:** Student pushed commit `feat: store and saving`: `store.ts` (`createAppStore(preloadedState)` factory plus the app `store` created with `loadCart(localStorage)` and `persistCart`), `cartStorage.ts` (`parseQuantities`, `loadCart`, `persistCart`), typed hooks in `hooks.ts`, `Provider` in `main.tsx`. 79 tests pass; lint and `tsc` clean.
- **Options considered:** Status after an aborted request: keep `'loading'` vs return to `'idle'`. Criteria: a remounted component must be able to start loading again.
- **Decision & justification:** The slice tracks `currentRequestId`; when the current request is aborted the status returns to `'idle'`, so a later mount can reload. Persistence follows the logged decisions: rehydration through `preloadedState`, only `cart.quantities` written, write only when the `state.cart` reference changes, strict validation (digits-only ids, integer quantities from 1 to `MAX_QUANTITY`), broken JSON or unreadable storage gives an empty cart, write failures do not break the store.
- **Concepts explained:** `currentRequestId` guards against an old request changing the status of a newer one.
- **TODO:** Cart count vs total mismatch for ids missing from `products`; UI (product list, cart summary, theme Context); router library; E2E decisions.

## 2026-12-28 — Router: needed or not

- **Did:** Decided whether the app needs a router; no code written yet.
- **Options considered:** React Router, TanStack Router, or no router. Criteria: what "persists across navigation" (Feature 4) requires, setup cost vs what the student already knows from the Routing task, fit with the rest of the stack. Reading: `docs/router.md`.
- **Decision & justification:** The app needs several pages: Feature 4 requires the cart summary to persist across navigation, and the E2E journey "cart persists across navigation" checks exactly a move between pages, which cannot be tested on a single page.
- **Concepts explained:** A layout that stays mounted while the routed content changes.
- **TODO:** Choose the router library (React Router vs TanStack Router) and what the pages are.

## 2026-12-28 — Router library, pages, UI and theme provider (student-written) reviewed

- **Did:** Student chose React Router and three routes: catalog (`/`), cart (`/cart`) and a 404 page. Wrote `Layout` (header with navigation, `CartSummary`, `ThemeToggle`, `<Outlet />`; loads products on mount and aborts on unmount), `ProductsGate`, `ProductCard`, `QuantityControls`, `CartLine`, the pages, `money.ts`, and `theme/` (`ThemeContext`, `ThemeProvider`, `useTheme`) plus tests. `appStore.ts` now holds the app store with persistence. 115 tests pass; lint, format, `tsc` and `pnpm build` clean.
- **Options considered:** React Router vs TanStack Router. Criteria: setup cost, fit with the stack, pairing with Task 4. Reading: `docs/router.md`.
- **Decision & justification:** React Router, because it was already used in the previous course task (the Routing task), so there is no new setup cost. The summary and the theme toggle sit in the shared `Layout`, so they stay mounted across navigation.
- **Concepts explained:** A layout route keeps its children mounted while `<Outlet />` swaps the page.
- **TODO:** Justify the extra theme behaviour (storing the theme in `localStorage`, defaulting to the system preference) which was not logged before; count vs total mismatch for ids missing from `products`; E2E decisions; the Feature 6 text; deploy.

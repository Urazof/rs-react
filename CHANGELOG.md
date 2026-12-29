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
- **TODO:** Feature 6 text; deploy; unit tests for components/theme coverage check.

## 2026-12-28 — Theme persistence, unknown cart ids, E2E (student-written) reviewed

- **Did:** Student wrote the E2E suite in `e2e/` (`cart.spec.ts`, `persistence.spec.ts`, `theme.spec.ts`, helpers `support/mockApi.ts`, `support/ShopPage.ts`, `support/test.ts`), removed `e2e/example.spec.ts`, and made `cartSlice` drop cart entries with unknown ids after `loadProducts.fulfilled`. 115 unit tests pass; lint and format clean. The E2E run was done by the student on installed Chrome because the Chromium download fails on the mirror; not re-run in this review.
- **Options considered:** Stub the API with `page.route` vs the real API; page-object helper vs inline selectors; cleaning the cart of unknown ids vs counting only known products. Criteria: CI reliability, what the spec proves, consistency of count and total.
- **Decision & justification:** Network is stubbed with `page.route`, the real `fakestoreapi.com` is never called. Theme is stored in `localStorage` so the user's choice survives a reload; the system preference is a sensible default before the first choice. After a successful products load the cart drops unknown ids through `extraReducers`, so count and total cannot diverge. Specs use a `ShopPage` page object and a fixture that installs the API stub.
- **Concepts explained:** Playwright gives every test a fresh browser context, so `localStorage` starts clean; `addInitScript` runs on every navigation, including reloads.
- **TODO:** Keep `channel: 'chrome'` out of the committed Playwright config; Feature 6 text; deploy.

## 2026-12-28 — Unknown-id cleanup risk accepted; Feature 6 draft

- **Did:** Discussed the risk of the cart cleanup after `loadProducts.fulfilled` and drafted the cart half of the Feature 6 rationale.
- **Options considered:** Clean unknown ids after a load vs count only known products. Criteria: what happens with a partial API response.
- **Decision & justification:** The cleanup stays. `fakestoreapi.com` always returns the whole catalog without pagination, and a network error produces `rejected`, which leaves the cart untouched, so a partial list cannot wipe the cart.
- **Concepts explained:** `rejected` does not run the `fulfilled` case, so a failed request never reaches the cleanup.
- **TODO:** Add the theme-in-Context reasoning to the Feature 6 text and put it in `README.md`; deploy.

## 2026-12-28 — Coverage and Feature 6 text

- **Did:** Ran `pnpm coverage`: 115 tests pass, statements 99.5%, branches 97.33%, functions 100%, lines 99.47% (above the 80% bar). Student wrote the cart-in-store, cart-in-Context and conclusion paragraphs of the Feature 6 rationale; it is not in `README.md` yet.
- **Options considered:** Where to keep the rationale: `README.md` vs `CHANGELOG.md`. Criteria: where a reviewer looks first.
- **Decision & justification:** Student's text: the cart is in the store because it changes often, each component reads its own piece and the subscription is selective. In Context the value is one object whose reference changes on every add, so every consumer re-renders, including cards of other products. Conclusion: Context has no selective subscription, so it fits rare shared values like the theme, while frequently changing state with different readers belongs in a store.
- **Concepts explained:** A new Context value reference re-renders all consumers.
- **TODO:** Deploy; PR into `state-management`.

## 2026-12-28 — README rationale; GitHub Pages and direct links

- **Did:** At the student's request, added a "Context vs store" section to `README.md` built from the student's own wording (theme reasoning taken from the earlier logged decision). `pnpm format` and `verify:harness` pass.
- **Options considered:** Deploy to GitHub Pages; direct visit or F5 on `/cart` shows GitHub's own 404 page because Pages has no SPA fallback. Ways to deal with it: a `404.html` that Pages serves for unknown paths (copy of `index.html`, or a redirect script), or hash-based routing. Criteria: does the URL stay clean, does it work from a subpath, what it does to the existing E2E tests (they run on `/`).
- **Decision & justification:** `HashRouter` (option 3): it needs no server-side setup, and the only cost is small test changes, which makes it the simplest option here.
- **Concepts explained:** Pages serves static files only, so any path without a file returns its 404; the router needs `index.html` to load first. A project site lives under `/<repo>/`, which needs `base` in Vite and `basename` in React Router.
- **TODO:** Commit and push this `CHANGELOG.md` update so the PR shows the final log.
- **PR:** Student opened PR #3 `state-management_Urazof` into `state-management` with the filled template, screenshot and live link <https://urazof.github.io/rs-react/state-management/> (HTTP 200; the served assets use the `/rs-react/state-management/` base). CI `check` and `e2e` jobs both passed on the latest push. A unit test in `ProductCard.test.tsx` uses a React `Profiler`.
- **Done by student:** switched `src/main.tsx` to `HashRouter` (commit `fix: router`, pushed). No `base` was set in `vite.config.ts`; the student reports the deploy works without it. 115 unit tests, lint and build pass; E2E not re-run in this review.

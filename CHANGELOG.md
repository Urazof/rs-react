# Decision log — Character Catalog (Task 2)

## 2026-12-17 — Router choice

- **Did:** Chose the router; no code yet.
- **Options considered:** React Router vs TanStack Router. Criteria: API for nested layouts, path and search params; data-loading model; bundle and learning cost; pairing with later state/query choices. Reading: `docs/router.md`, TanStack Router docs.
- **Decision & justification:** React Router — "it is more widespread".
- **Concepts explained:** —
- **TODO:** Choose data vs declarative mode.

## 2026-12-17 — Router mode

- **Did:** Chose the React Router mode; no code yet.
- **Options considered:** Declarative vs data mode. Criteria: where data is fetched, pending and error handling, testability. Reading: React Router "Picking a Mode" and data mode docs.
- **Decision & justification:** Data mode — "loading, pending state and errors are described in the route, so no manual useEffect and no race-condition protection are needed".
- **Concepts explained:** The router drops results of stale navigations; the loader gets `request.signal`, which must be passed to `fetch` to cancel the request itself.
- **TODO:** Choose the URL schema.

## 2026-12-17 — URL schema

- **Did:** Chose the URL schema; no code yet.
- **Options considered:** Each of page, search and selected character in the path or in the query. Criteria: resource identity vs list filtering; open/closed detail URLs; fit with nested routes; share, reload and back behavior.
- **Decision & justification:** Open: `/details/5?page=2&search=rick`; closed: `/?page=2&search=rick` — "the id identifies one specific character; `details/:id` is nested in the list route, so the list stays on screen and the detail shows in `<Outlet />`; a shared link, reload and back show the same screen".
- **Concepts explained:** `request.signal` cancels a stale request only when passed to `fetch`.
- **TODO:** Sketch components, state and loaders.

## 2026-12-20 — Component, state and loader sketch

- **Did:** Student described the app structure in prose; no code yet.
- **Options considered:** What lives in the URL vs in component state vs in the router; where data loads. Reading: React Router data mode routing, data loading, pending UI.
- **Decision & justification:** Student's sketch: a shared frame (header, nav) with an `Outlet`; inside it a home page (search, list, pagination, nested place for the card), About, and a not-found page for any unknown URL. Page, search and selected character live in the URL; the search field text lives in the field until submit; loaded data and pending state live in the router. List loader reads page and search from the URL; an empty result is an empty list, not an error. Detail loader reads the id; a missing character shows an error in the card's place while the list stays; a new click cancels the previous request. `/` without a page adds the first page to the URL and keeps the rest. Opening and closing the card keeps page and search. A new search with an open card closes it and resets the page to 1.
- **Concepts explained:** —
- **TODO:** Turn the sketch into a concrete route tree (paths, loaders, error boundaries); then start the first slice. Decide the unit/E2E testing strategy before writing tests.

## 2026-12-20 — Route tree and loader behavior

- **Did:** Student gave the route tree and answered five questions; no code yet.
- **Options considered:** Where `errorElement` lives; how the list loader tells an empty search from a real failure; where the default page is added; when the list reloads; where the pending indicator for the card is shown. Reading: data loading, `redirect`, `shouldRevalidate`, pending UI.
- **Decision & justification:** Tree: layout (header, nav) → list page → card (nested, beside the list); About; not found. `errorElement` on the card route, so an error replaces only the card — "an error replaces the block it is set on; on the outer frame only, the whole page would disappear". List loader: HTTP 404 means an empty list, any other failure is a real error. A missing page makes the loader redirect to the same URL with `page=1`. Opening a card does not reload the list because only the path changes; links must carry `page` and `search`. The list page shows the card's pending indicator while the navigation target is a `/details/` URL, because the card is not rendered yet.
- **Concepts explained:** By default a route's loader re-runs when its own params change or when any search param changes (not only `page` and `search`), so a page change with a card open also reloads the card; `shouldRevalidate` can narrow this.
- **TODO:** Concrete `path` values, index route for the empty place beside the list, and what the pending check reads (navigation state and target location).

## 2026-12-20 — Slice 1: router and layout

- **Did:** Student added `react-router`, `src/router.tsx` (`createBrowserRouter`: `Layout` with index, `about`, `*`), `src/components/Layout.tsx` (nav links and `<Outlet />`), placeholder pages in `src/pages/`, and `RouterProvider` in `src/main.tsx`.
- **Options considered:** — (follows the logged router, mode and URL decisions)
- **Decision & justification:** Unknown routes are a child `*` route inside `Layout`, so the header stays on the 404 page.
- **Concepts explained:** `<Link>` changes the URL through the router without a page reload, so app state survives; `<a href>` reloads the page.
- **TODO:** 404 page needs a link back to the app; unused `App.tsx` and its smoke test to replace; unused `router` dependency in `package.json` to check.

## 2026-12-21 — Slice 2: list loader

- **Did:** Student added the API adapter `src/api/characters.ts` (`fetchCharacters(page, search, signal)`, explicit types, HTTP 404 means an empty result), `src/pages/homeLoader.ts` (reads `page` and `search` from `request.url`, redirects to `page=1` when the page is missing or invalid, passes `request.signal`), wired it to the index route, and `HomePage` prints the names. Removed the unused `router` dependency.
- **Options considered:** — (follows the logged route tree and loader decisions)
- **Decision & justification:** Adapter and loader are separate modules; the loader only parses the URL and calls the adapter.
- **Concepts explained:** A `loader` is a plain function run by the router before render, so it reads the URL from `request.url`; hooks such as `useSearchParams` work only inside components.
- **TODO:** Pagination controls and search form; error element for failed list requests; 404 page link; replace `App.tsx` and its smoke test.

## 2026-12-21 — Slice 3: pagination and search

- **Did:** Student added `src/components/Pagination.tsx` (links keep the current search and change only `page`), `src/components/SearchForm.tsx` (GET `<Form>` with a hidden `page=1`), and an empty-result message in `HomePage`.
- **Options considered:** Controlled input with `useState` vs uncontrolled input read by the GET form.
- **Decision & justification:** Uncontrolled input — "a GET form reads its own fields and builds the URL, so a copy of the text in `useState` adds nothing; no `onChange` handler and no re-render on every letter". `key={search}` re-creates the input when the URL changes (back/forward).
- **Concepts explained:** A GET `<Form>` replaces the query string with its fields; the hidden `page=1` is what resets the page on a new search.
- **TODO:** With a page past the last one the list is empty and pagination is hidden, so the user has no link back; error element for a failed list request.

## 2026-12-23 — Slice 4: details card via Outlet

- **Did:** Student restructured the route tree: the list became a pathless wrapper route (`HomePage` + `homeLoader`) with two children, an index route without a component for `/` and `details/:id` (`DetailsPage`, `detailsLoader`, `ErrorBoundary: DetailsError`). Added `fetchCharacter(id, signal)` (HTTP 404 throws), list items as links keeping `search`, close links keeping `page` and `search`, the pending indicator shown by `HomePage` through `useNavigation`, and a "Back to the first page" link in `NoResults` for pages past the last.
- **Options considered:** — (follows the logged route tree decision)
- **Decision & justification:** "A route with `index: true` cannot have children and cannot wrap other routes; a pathless route adds a component and a loader without changing the URL, so `/` and `/details/5` both show the list."
- **Concepts explained:** The card is not rendered while its loader runs, so the parent shows the pending indicator from `navigation.location`.
- **TODO:** About content; link back on the 404 page; replace `App.tsx` and its smoke test; testing strategy decision; E2E scope decision; deploy with SPA fallback.

## 2026-12-23 — Testing strategy

- **Did:** Chose what unit tests cover and how the network is replaced; no tests yet. The pre-push hook runs `pnpm test`, which fails while `src/` has no test files.
- **Options considered:** Unit/RTL vs E2E per piece of behavior; network replaced by `vi.stubGlobal('fetch', ...)`, `vi.mock` of the adapter, or a request-intercepting library. Criteria: speed and isolation, logic vs rendering, what each test must prove. Reading: `docs/README.md` Vitest and RTL links, `createMemoryRouter`.
- **Decision & justification:** Unit tests: the adapter (request URL, 404, errors, signal), `homeLoader` and `detailsLoader` (redirect, id check), components (pagination, search, list, "nothing found") and whole routes on `createMemoryRouter`. E2E: paging, open and close a card, search, 404, reload on a nested URL, the back button. Network: `vi.stubGlobal('fetch', ...)` — "one way covers the adapter, the loaders and the components, and the real adapter code runs, so both the request URL and the 404 handling are checked".
- **Concepts explained:** —
- **TODO:** E2E structure (page-object helper vs inline selectors) is still open; write the unit tests; reach the coverage bar.

## 2026-12-23 — Slice 6: unit tests

- **Did:** Student wrote 8 test files (adapter, both loaders, `CharacterList`, `NoResults`, `Pagination`, `SearchForm`, whole route table on `createMemoryRouter`) plus shared fixtures in `src/test/fixtures.ts`; 42 tests pass, coverage 100% statements, 95.45% branches. The pre-push hook passes again.
- **Options considered:** — (follows the logged testing strategy)
- **Decision & justification:** `vi.unstubAllGlobals()` runs after each test (in `vitest.setup.ts`) — "a stub from one test leaks into the next tests of the same file; a test that never stubbed `fetch` would get a stale response and pass or fail depending on test order".
- **Concepts explained:** Vitest isolates test files from each other but not tests inside one file.
- **TODO:** E2E structure decision and specs; deploy with SPA fallback; PR into `routing`.

## 2026-12-23 — Slice 7: E2E tests

- **Did:** Student wrote Playwright specs in `e2e/` (`pagination`, `search`, `details`, `history`, `pages`) with a page object `e2e/support/CatalogPage.ts`, an API stub `e2e/support/mockApi.ts` and a shared `test` fixture `e2e/support/test.ts`. Journeys: paging, search, open and close a card, card error, reload on a nested address, back button, About, 404.
- **Options considered:** Page object vs inline selectors; real API vs `page.route` interception. Criteria: repeated actions, readability as user scenarios, cost of interface changes; stability, closeness to real use, speed. Reading: Playwright locators, Page Object Models, Mock APIs.
- **Decision & justification:** Page object — "the same actions (open an address, search, open and close a card) repeat in almost every scenario, and when the interface changes one file is edited". Interception with `page.route` — "tests do not depend on the network, rate limits or changes of the real API, run fast and always see the same six characters".
- **Concepts explained:** —
- **TODO:** Run `pnpm e2e` on the student's machine (the reviewer's run could not download the Playwright browser); deploy with SPA fallback; PR into `routing`.

## 2026-12-23 — Hosting

- **Did:** Chose the hosting; no config yet. The Playwright browser download failed on the student's machine too (download mirror unavailable), so E2E specs are not run yet.
- **Options considered:** GitHub Pages, Netlify, Vercel. Criteria: config in files vs panel, how the SPA fallback is set, free plan limits, how the branch is published. Reading: Vite static deploy guide.
- **Decision & justification:** GitHub Pages — "configured by files in the repository, the free plan is enough, the branch is published from GitHub".
- **Concepts explained:** —
- **TODO:** SPA fallback on GitHub Pages and the `/repo-name/` base path (Vite `base`, router `basename`); run `pnpm e2e` once the browser downloads; PR into `routing` with the live link.

## 2026-12-23 — Path prefix for GitHub Pages

- **Did:** Student added `src/basename.ts` (`getBasename()` from Vite's `BASE_URL`, `stripBasename()`), passed `basename` to `createBrowserRouter`, and made `homeLoader` cut the prefix off before `redirect`, so the prefix is not doubled. Added `src/basename.test.ts` and prefix cases in `src/router.test.tsx`. Deploy needs no changes: the course `pages.yml` in `main` builds with `--base` and copies `index.html` to `404.html` as the SPA fallback.
- **Options considered:** — (follows the logged hosting decision)
- **Decision & justification:** "The router adds the app's prefix to a redirect target itself, while `request.url` already contains it, so the loader cuts it off".
- **Concepts explained:** A plain `<a href="/about">` is read literally from the site root, so it bypasses the app and the prefix; `<Link>` goes through the router, which adds `basename`.
- **TODO:** Check the live URL after the CI and Pages runs; run `pnpm e2e` once the browser downloads; PR into `routing` with the live link.

## 2026-12-23 — Styling

- **Did:** Student added plain CSS in `src/index.css` (variables, light/dark palette from the system theme, no component libraries), class names in `Layout` and `HomePage`, and `NavLink` for the navigation so the current page is marked. The deployed site was checked by the student after the change.
- **Options considered:** — (no gated design decision)
- **Decision & justification:** Plain CSS with variables instead of inline styles.
- **Concepts explained:** `NavLink` marks the active link; `end` on the home link keeps it from matching every path.
- **TODO:** —

## 2026-12-23 — Final reconciliation

- **Did:** Reconciled the decision points of the task with this log at the end of the work. Pull request #2 into `routing`; the live site is deployed by the course workflow and was checked by the student; CI (lint, format, coverage, build, E2E) is green on the last push.
- **Options considered:** —
- **Decision & justification:**
  - Router: React Router — logged with the student's reason (2026-12-17, Router choice).
  - Router mode: data mode — logged with the student's reason (Router mode).
  - URL schema: `/details/:id?page=&search=` — logged with the student's reason (URL schema).
  - Testing strategy: unit tests for the adapter, loaders, components and whole routes on `createMemoryRouter`; network replaced by `vi.stubGlobal('fetch', ...)` — logged with the student's reason (Testing strategy).
  - E2E scope and structure: journeys for paging, search, card, 404, reload and back; page object and `page.route` — logged with the student's reasons (Slice 7).
  - Hosting: GitHub Pages — logged with the student's reason (Hosting).
  - No decision point was left open, deferred or declined. No request to suspend the coaching rules was made.
- **Concepts explained:** Request cancellation with `request.signal`; default loader revalidation; pathless wrapper routes and `Outlet`; unstubbing globals between tests; `basename` and why `<a href>` bypasses it.
- **TODO:** `pnpm e2e` was not run on the student's machine (the Playwright browser download failed); the E2E job in CI passes.

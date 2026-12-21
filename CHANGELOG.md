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

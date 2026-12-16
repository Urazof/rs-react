# Decision log — Weather Dashboard (Task 1)

## 2026-12-13 — Reading the task and sketching the screen

- **Did:** Read `docs/TASK.md`. Sketched the screen top to bottom; no code yet.
- **Options considered:** Not a gated decision. Walked through Features 2–7 to find screen parts missing from the first sketch (units selector, loading/error states, saved-locations list with per-item status, Error Boundary trigger).
- **Decision & justification:** Student's layout: search input + units selector + Search button; below it a weather card that also shows loading or error and has a "save" button; below that a list of saved locations, each with its units, "refresh" and "remove" buttons and its own loading state; a test button at the bottom that throws a render error caught by the Error Boundary. Search flow: Open-Meteo Geocoding API picks the most likely match, its coordinates go to the weather API. Temperature is converted to Celsius when stored.
- **Concepts explained:** Open-Meteo needs coordinates, so search is two requests (geocoding, then weather).
- **TODO:** Open questions from the sketch (see next session). Component decomposition decision not started.

## 2026-12-13 — Where "city not found" is shown

- **Did:** Decision only; no code yet.
- **Options considered:** Show the message under the search input, or in the weather card. Criteria: where the user looks for the result of their search.
- **Decision & justification:** In the weather card — "that is where the user expects to get the result."
- **Concepts explained:** Open-Meteo returns weather as a WMO `weather_code` number (e.g. `0` clear, `61` light rain), so the UI needs a code-to-text/icon mapping. A `loading` status saved to `localStorage` describes a request that died with the page.
- **TODO:** Open: `tempC` naming vs storing the value in the requested units; where WMO codes become text; status of restored items after reload; Error Boundary scope and recovery.

## 2026-12-13 — Status of saved locations after a reload

- **Did:** Decision only; no code yet.
- **Options considered:** Refetch on load; reset to `idle` and show cached weather; mark as `error` ("loading interrupted"). Criteria: number of requests on page open, how stale the shown data may be, the "no duplicate requests" requirement.
- **Decision & justification:** Reset restored items to `idle` and show the cached weather, zero requests on start — "many requests are not needed, and the weather does not change every 5 seconds."
- **Concepts explained:** A `loading` status saved before a reload describes a request that no longer exists.
- **TODO:** —

## 2026-12-13 — Error Boundary scope and recovery

- **Did:** Decision only; no code yet.
- **Options considered:** Wrap the whole app (fallback replaces the whole screen) or only a part; recover with a page reload or with a reset inside the app. Criteria: what stays usable when one part fails, how the user gets back.
- **Decision & justification:** Wrap the weather card; the fallback has a "reset" button that clears the error through state — "the error does not take down the whole page, and the user recovers without a reload."
- **Concepts explained:** —
- **TODO:** Decide how the test button (at the bottom of the page) makes the card throw.

## 2026-12-13 — Note: ambiguity in the task spec

- **Note:** The spec fixes the field name `tempC` but also stores per-location `units` and fetches "in the selected units". Two readings: (A) `tempC` holds the value in the location's units; (B) `tempC` is always Celsius and is converted for display. Student to choose and justify; may ask the course in Discord.

## 2026-12-13 — Units of the stored temperature (`tempC`)

- **Did:** Decision only; no code yet.
- **Options considered:** (A) `tempC` holds the value in the location's units, as returned by the API; (B) `tempC` is always Celsius, converted for display. Criteria: what the spec fixes, what a reader of the code will understand, where conversion errors can happen.
- **Decision & justification:** A — store the value exactly as the API returned it in the requested units; "it is the source of truth", and `units` says how to read it.
- **Concepts explained:** —
- **TODO:** Be ready to explain the `tempC` name vs stored units at the review.

## 2026-12-13 — Where the WMO weather code becomes text

- **Did:** Decision only; no code yet.
- **Options considered:** Convert the code to text when storing, or store the code and convert at display. Criteria: what the fixed data shape holds, where the mapping lives.
- **Decision & justification:** Store the numeric code; map it to a human-readable condition name at display.
- **Concepts explained:** —
- **TODO:** Which codes to cover, and what to show for an unknown code.

## 2026-12-13 — Component decomposition

- **Did:** Decision only; no code yet.
- **Options considered:** Criteria: single responsibility, where state lives (lift it to the closest common parent of its readers and writers), testability through props, reuse. Reading: `docs/TASK.md` (Technical Requirements, item 3); react.dev "Sharing State Between Components".
- **Decision & justification:**
  - `App` — composes the page, no props; holds saved locations (persisted via `localStorage`), the current weather and the debug "break the card" flag.
  - `SearchBar` — input, units selector, Search button; local state: query and units.
  - `WeatherCard` — spinner, error or weather with a Save button; no local state; props: weather, status, error, is-saved, `onSave`, break flag.
  - `WeatherDisplay` — temperature with units, decoded weather code, icon; no local state; reused in `WeatherCard` and `SavedLocationItem`.
  - `SavedLocations` — the list or an empty message; props: items, `onRefresh(id)`, `onRemove(id)`.
  - `SavedLocationItem` — city, `WeatherDisplay`, refresh status, Refresh/Remove; props: the item, `onRefresh()`, `onRemove()` without arguments; no local state (the per-item status lives in the array).
  - `ErrorBoundary` — props: children, `onReset`; state: has-error flag.
  - Why, in the student's words: `WeatherDisplay` is reused in two places; the children have no local state, data lives in `App`.
- **Concepts explained:** —
- **TODO:** `SearchBar` props vs local state (one source of truth) and the submit callback; how `App` learns the units to save; how `isSaved` is computed (same city in other units?); `onReset` must also clear the break flag; where the fetch effects live (risk of a "god" `App`). `useState` vs `useReducer` for saved locations — not decided yet.

## 2026-12-13 — Component decomposition: open questions closed

- **Did:** Decision only; no code yet.
- **Options considered:** Follow-up questions from the decomposition entry.
- **Decision & justification:**
  - `SearchBar` holds the only copy of `query` and `units` in its own state; it gets no city/units props; `App` learns about a search through `onSearch(query, units)`.
  - `App` takes the units for a new saved location from the current search result object, where they were written when the search ran.
  - `isSaved` uses a composite key: coordinates + units. Paris in Celsius and Paris in Fahrenheit are two different saved locations.
  - `onReset` clears the "break" flag in `App`, "so the card does not throw again after recovery."
  - Fetch effects should not sit inline in `App`: "with two fetch effects it would be overloaded with business logic." To be confirmed at the custom-hook decision point.
- **Concepts explained:** Two copies of the same state (props and local state) mean two sources of truth.
- **TODO:** Decide `useState` vs `useReducer` for saved locations; then custom hook vs inline for fetching.

## 2026-12-13 — Implementation order and working mode

- **Did:** Agreed on the order of implementation; no code yet. The student writes the code by hand; the AI explains, asks questions and reviews.
- **Options considered:** Order follows dependencies; each step is one commit with its tests: 0 data types → 1 `SearchBar` → 2 `WeatherDisplay` + weather-code mapping → 3 API functions (no React) → 4 search via `useEffect` + `WeatherCard` (custom-hook decision first) → 5 saved-locations state + `SavedLocations`/`SavedLocationItem` (`useState` vs `useReducer` decision first) → 6 per-item refetch → 7 `useLocalStorage` → 8 Error Boundary → 9 coverage, deploy, PR.
- **Decision & justification:** Unresolved (not student's call yet) — order proposed by the AI from dependencies; each step's design questions are answered by the student before its code.
- **Concepts explained:** Commit history should reflect the process (one commit per step, not one at the end); tests target user-visible behavior.
- **TODO:** Answer step 0 questions; `useState` vs `useReducer` before step 5; custom hook vs inline before step 4.

## 2026-12-14 — Step 0: data types

- **Did:** Decisions only; `src/types.ts` not written yet.
- **Options considered:** (1) Where types live: one `src/types.ts`, next to the owning module, or inside components. Criteria: which modules import them, import cycles, where a reader looks. (2) Type of the current search result: reuse `SavedLocation`, a separate type, or a shared base that `SavedLocation` extends. Criteria: which fields the card needs, which only a saved item needs (`id`, `status`), how easily a result becomes a `SavedLocation`. (3) Raw Open-Meteo response types: only the fields the app reads, the full response, or no raw types. Criteria: which fields are read, what happens when the API shape changes, where the API/app boundary lies. Reading: `docs/TASK.md` Feature 4; Open-Meteo geocoding and forecast docs.
- **Decision & justification:**
  - One `src/types.ts` — "`Units`, `Status`, `SavedLocation` are used on all layers at once."
  - Shared base + `SavedLocation` extends it — "removes duplicated fields in UI components."
  - Raw response types describe only the fields the app reads — "protects the domain model from changes in unneeded parts of the response." (Confirmed by the student.)
  - Raw Open-Meteo response types live next to the API functions in `api/`, not in `src/types.ts` — "outside the response parser nobody should know about them."
- **Concepts explained:** —
- **TODO:** Student writes `src/types.ts`; the extended `SavedLocation` must match the TASK.md shape field by field, optional fields included.

## 2026-12-14 — Step 0: `src/types.ts` written and reviewed

- **Did:** Student wrote `src/types.ts`: `Units`, `Status`, `WeatherMetrics`, base `WeatherLocation`, `SavedLocation extends WeatherLocation`. First version differed from the spec (nested `coordinates`, required `weather`, `weatherCode`, no `fetchedAt`, `error: string | null`, extra `country`/`windSpeed`/`humidity`, a `SearchState` type); the student fixed it after review. The result matches TASK.md Feature 4 field by field.
- **Options considered:** Review questions: keep or drop fields the UI does not read; `RequestStatus` vs the spec's `Status` name; define the search state now or at step 4.
- **Decision & justification:** Student dropped the extra fields, renamed the type back to `Status`, and removed `SearchState` (search state is deferred to step 4). Declined by student — choices made in code, no reasons given yet; justification owed.
- **Concepts explained:** An optional field (`error?: string`) and a nullable field (`error: string | null`) are different contracts, e.g. in what `JSON.stringify` writes to `localStorage`.
- **Explain-back (student):** "A derived interface (`SavedLocation`) cannot weaken a required property of its base (`WeatherLocation`)", so `weather` must be optional in the base. Whether the search card needs a narrowed type (e.g. `Required<Pick<WeatherLocation, 'weather'>>`) or `status === 'success'` is enough is left for step 4.
- **TODO:** Search-state type at step 4, including the narrowing question.

## 2026-12-14 — Step 1: `SearchBar` behavior

- **Did:** Decisions only; `SearchBar` not written yet. Step 0 committed (`b6a3bfe`); lint, format and build clean.
- **Options considered:** (1) Trigger: `<form onSubmit>` vs `onClick` on the button. Criteria: Enter key, screen reader, `userEvent` test. (2) Empty or whitespace input: disabled button, silent no-op, or submit with a hint. Criteria: what the user sees, where validation lives, extra requests. (3) During loading: `SearchBar` unaware, or an `isLoading`-style prop that disables the button. Criteria: "no duplicate requests", second copy of state, prop count. (4) Test queries: `getByRole`/`getByLabelText` vs `data-testid`. Criteria: user-visible behavior vs implementation detail. Reading: react.dev `<form>` and "Responding to Events"; `docs/README.md` RTL links.
- **Decision & justification:**
  - `<form onSubmit>` with `e.preventDefault()` and a `type="submit"` button — "supports submitting with Enter out of the box, without catching the key by hand."
  - The hint disappears on the next input in the field (`onChange`) — "the user immediately sees a reaction to fixing the error."
  - The hint is a third piece of `SearchBar` local state (`validationError: string | null` or `showError: boolean`; final type chosen in code).
  - Empty input: submit goes through, `SearchBar` checks `query.trim()` and shows a hint such as "Enter a city name" — "the user immediately sees a clear reason."
  - One boolean loading prop disables the button — "does not duplicate state, adds only one boolean prop and reliably protects against repeated clicks and the 'no duplicate requests' requirement."
  - Tests use `getByRole` and `getByLabelText`, with a visible `<label>` or `aria-label` on the input and the units selector. Reason implied: query the UI the way the user perceives it.
- **Concepts explained:** —
  - Hint state is `showError: boolean`; the text "Please enter a city name" lives in JSX — "there is one error text, and it shows only for an empty or whitespace field on submit, so a flag is cleaner."
- **TODO:** Write `SearchBar` and its tests.

## 2026-12-14 — Step 1: `SearchBar` written, first review

- **Did:** Student wrote `src/components/SearchBar.tsx` and `src/components/SearchBar.test.tsx` (5 tests: submit by button and by Enter with trimmed query and units, hint on empty input, hint hides on typing, button disabled while loading). Tests pass; type-check clean; `pnpm lint` reports 12 warnings (10 × `require-unicode-regexp`, 2 × `max-lines-per-function`).
- **Options considered:** Review questions: the `as Units` cast in the units handler; whether Enter submits while loading; how to bring the component and the test `describe` under the 50-line limit.
- **Decision & justification:** Pending — student answers the review questions.
- **Concepts explained:** —
- **TODO:** Fix lint warnings; answer review questions; commit step 1.

## 2026-12-14 — Step 1: `SearchBar` second review

- **Did:** Tests updated: `u` flag added, split into two `describe` blocks, new test "Enter while loading does not call `onSearch`". `SearchBar.tsx` on disk unchanged (no `UnitsSelect`/`CityInput`, still `as Units`, no `isLoading` check), so 1 lint warning remains (`max-lines-per-function`, 64 lines). 5 tests pass.
- **Options considered:** —
- **Decision & justification:**
  - Split: extract `UnitsSelect` and `CityInput` subcomponents in the same file. Reason not given yet.
  - Replace `as Units` with a type guard — "with `as` the compiler stays silent if an `<option>` value changes, and an invalid string reaches the API request at runtime."
  - Student's claim: a disabled submit button does not stop Enter from submitting the form, so `handleSubmit` needs `if (isLoading) return;`. The new test passes without that check, which contradicts the claim; student to reconcile.
  - `setShowError(false)` can be called without the `if`.
- **Concepts explained:** —
- **TODO:** Save the component changes; reconcile the Enter test result with the explanation; commit step 1.
- **Update (student):** Reconciled: with a disabled default button the browser does not run implicit submission on Enter, and `userEvent` follows that algorithm, so the test passes without the check. `if (isLoading) return;` stays as a guard against programmatic submission (`form.requestSubmit()`), which bypasses the button. `CityInput` and `UnitsSelect` — "each subcomponent encapsulates one input field with its `<label>` and ARIA attributes."
- **Concepts explained:** HTML implicit submission is skipped when the form's default button is disabled.
- **Update:** Component saved: `CityInput`, `UnitsSelect`, `isUnits` type guard, `isLoading` guard in `handleSubmit`, unconditional `setShowError(false)`. Tests 5/5, lint 0 warnings, type-check and format clean. `SearchBar.tsx` coverage: 95.83% statements, 86.66% branches; line 73 (the `isLoading` guard) not covered.
- **Decision (student):** Keep the `if (isLoading) return;` guard and leave it uncovered; no `fireEvent.submit` test — "tests check only user behavior through `userEvent`."
- **TODO:** Commit step 1. Next: step 2, `WeatherDisplay` + WMO code mapping.

## 2026-12-14 — Step 2: `WeatherDisplay` and WMO code mapping

- **Did:** Decisions only; no code yet. Step 1 committed (`9ade652`).
- **Options considered:** (1) Coverage: the full WMO table from the Open-Meteo docs, or only groups. Criteria: table size, what the user sees, number of tests. (2) Unknown code: "Unknown", the raw number, or hide the line. Criteria: clarity for the user, help in debugging. (3) Mapping location: a pure function in its own module, or inside `WeatherDisplay`. Criteria: testing without React, reuse. (4) Icon: emoji, SVG files, or CSS. Criteria: accessibility, weight. Reading: Open-Meteo docs, "WMO Weather interpretation codes".
- **Decision & justification:**
  - Full WMO table — "it is only ~30 lines in an isolated dictionary."
  - Unknown code: the user sees "Unknown weather"; no console logging (TASK.md Feature 3 requires a clean console); the raw code is exposed in a `title` tooltip such as `WMO code: ${code}` for debugging. Options weighed: log only in dev, no log + `title`, always log.
  - The mapping is a pure function in its own module — "so it can be covered by unit tests quickly."
  - Icons: emoji with `aria-hidden="true"` next to the text description. Reason implied: the text carries the meaning for screen readers.
- **Concepts explained:** —
- **TODO:** Write the mapping module, `WeatherDisplay` and their tests.

## 2026-12-14 — Step 2: code review

- **Did:** Student wrote `src/weather/codes.ts` (`getWeatherInfo`, full WMO table, "Unknown weather" fallback), `src/components/WeatherDisplay.tsx` (rounded temperature with °C/°F by `units`, emoji `aria-hidden`, `title` with the WMO code) and tests for both. 15 tests pass; lint and type-check clean; `oxfmt --check` fails on all 4 new files.
- **Options considered:** Review question: the type `Record<number, WeatherInfo>` claims every number has an entry, so `WMO_CODES[999]` is typed `WeatherInfo` while it is `undefined` at runtime (`noUncheckedIndexedAccess` is off).
- **Decision & justification:** `Partial<Record<number, WeatherInfo>>` — "so the change stays local" (vs `Map` or the project-wide `noUncheckedIndexedAccess` flag).
- **Concepts explained:** An index type that claims every key exists hides `undefined` from the compiler.
- **TODO:** Commit step 2.
- **Update:** Fixed and formatted. 15 tests pass; lint, type-check and format clean.

## 2026-12-14 — Step 3: API functions — decisions

- **Did:** Decisions only; no code yet. Step 2 committed (`f847b44`, `46f1a63`).
- **Options considered:** (1) Two functions composed by the caller vs one `searchWeather(query, units)`. Criteria: refetch of a saved item with known coordinates, testing each part. (2) `throw new Error(...)` vs a discriminated union `{ ok: true, data } | { ok: false, error }`. Criteria: handling in `useEffect`, telling apart "not found" / network failure / `!response.ok`, where the user text is built. (3) `signal: AbortSignal` now or later. Criteria: rewrite cost at step 4, what to do with `AbortError`. (4) `vi.spyOn`/`vi.stubGlobal` on `fetch` vs MSW. Criteria: setup, closeness to real HTTP, reuse in component tests. Reading: `docs/README.md` Vitest/MSW links; Open-Meteo docs.
- **Decision & justification:**
  - Two functions, `geocodeCity` and `fetchWeather`, composed by the caller — "when a saved location is refreshed, the coordinates are already known and geocoding is not needed."
  - Discriminated union with the user-facing error text built in the API layer — "in `useEffect` the result is checked with a simple `if (!res.ok)`, and all branches ('city not found', network failure, `!response.ok`) are handled explicitly and turned into clear messages."
  - Both functions accept `signal?: AbortSignal` — "adding the optional `signal` from the start keeps the API contracts unchanged."
  - Abort: the API layer rethrows `AbortError` (does not mask it as a network error when `signal?.aborted`); the effect has one guard check after `await`.
  - Network mocked with `vi.spyOn(globalThis, 'fetch')` / `vi.stubGlobal('fetch', ...)` — "it is built into Vitest."
- **Concepts explained:** —
- **TODO:** A rethrown `AbortError` rejects the promise the effect awaits: decide where it is caught so it does not become an unhandled rejection (clean-console requirement). Write `api/` and its tests.

## 2026-12-14 — Step 3: code review

- **Did:** Student wrote `src/api/weather.ts` (raw response types with only the read fields, `ApiResult<T>` union, `geocodeCity`, `fetchWeather`, `AbortError` rethrown) and `src/api/weather.test.ts` (fetch mocked with `vi.stubGlobal`). 24 tests pass; lint, type-check and format clean; `weather.ts` 96.77% statements.
- **Options considered:** Review findings: both base URLs are `https://open-meteo.com` (not the API endpoints), and no test checks the URL; invalid JSON from `response.json()` is reported as a network error; error texts include raw HTTP status codes (human-readable requirement); the "missing `results`" case is named in a test but not tested; invalid forecast data (line 105) not covered; no test checks that `signal` reaches `fetch`.
- **Decision & justification:** Pending — student answers the review questions.
- **Concepts explained:** Mocked `fetch` hides a wrong URL unless a test asserts the request.
- **TODO:** Fix the URLs; answer review questions; commit step 3.
- **Update (student):** URLs fixed (`geocoding-api.open-meteo.com/v1/search`, `api.open-meteo.com/v1/forecast`); tests now assert the full endpoint and that `signal` reaches `fetch`; "missing `results`" and invalid-forecast cases tested; both functions build URLs with `URLSearchParams` — "both endpoints should be built the same way." 24 tests pass; lint, type-check and format clean.
- **Decision & justification:**
  - Invalid JSON is reported with the same message as a network failure — "for the end user the difference between a network failure and a corrupted server response does not matter."
  - Error texts are plain messages ("Unable to search for city right now", "Unable to load weather forecast…"); the HTTP status is not shown, or goes into the error element's `title` for debugging.
  - Why the tests missed the URL — "the stub replaced `fetch` and tests checked only query parameters, not the base URL." The proposed `startsWith('https://open-meteo.com')` check would not have caught this bug (the wrong URL starts with it); the tests as written assert the full endpoint.
- **Concepts explained:** A test assertion must be strict enough to fail on the bug it targets.

## 2026-12-14 — Step 4: search via `useEffect` — decisions

- **Did:** Decisions only; no code yet. Step 3 committed (`2b2b8f8`, `d086e08`).
- **Options considered:** (1) Custom hook vs inline in `App`. Criteria: testing the search logic apart from markup, reuse, size of `App`. (2) Effect triggered by a request object in state vs fetching from the `onSearch` handler (Feature 6 requires `useEffect`); repeated identical search. (3) Where `AbortError` is caught. Reading: `docs/hooks.md` — Custom Hooks; Basic Hooks (`useEffect`, cleanup, fetching).
- **Decision & justification:**
  - Custom hook `useWeatherSearch` in `src/hooks/useWeatherSearch.ts` — "it isolates the async cycle."
  - The effect depends on a request object in state (`{ query, units, requestId }`), updated by a `search(query, units)` callback; a new `requestId` makes a repeated identical search re-run the effect.
  - `AbortError` is caught in the `catch` of the async function inside `useEffect`, "so the promise does not become an unhandled rejection."
- **Concepts explained:** —
- **TODO:** Shape of the hook's return value and of the search state (narrowing question from step 0); skipping the effect when there is no request yet; `WeatherCard`.
- **Update (student):**
  - Search state is a discriminated union on `status`: `{ status: 'idle' } | { status: 'loading' } | { status: 'success'; data: WeatherLocation } | { status: 'error'; error: string }` — "it rules out impossible states at compile time." Closes the narrowing question from step 0.
  - First render: `request === null`, the effect returns early (`if (!request) return;`) without network calls; `WeatherCard` shows a friendly prompt for `idle`.
  - StrictMode: student expects 2 requests in DevTools (first canceled, second succeeds). Open point: StrictMode re-runs effects only on mount, when `request` is `null`; and one search is two sequential requests (geocoding, then forecast).
- **Concepts explained:** StrictMode in development mounts, unmounts and remounts a component, so mount effects and their cleanup run twice.
- **Update (student):** StrictMode corrected: on mount `params` is `null`, the guard returns both times, 0 requests. One search runs the effect once with two sequential requests (geocoding, forecast); one shared `controller.signal` goes to both "so the abort works at any stage of the chain."

## 2026-12-14 — Step 4: code review

- **Did:** Student wrote `src/hooks/useWeatherSearch.ts` (union state, `{ query, units, attempt }` params, effect with `AbortController`, abort guard) and `src/components/WeatherCard.tsx` (idle prompt, `<output>` loading, `role="alert"` error, success with `WeatherDisplay`), with tests. 32 tests pass; lint, type-check, format clean. Hook coverage: 85.71% statements, 44.44% branches (lines 18, 34, 76–77 uncovered). `App` not wired yet.
- **Options considered:** Review questions: `isAbortError` duplicated in `api/weather.ts` and the hook; the unmount test reads `result.current` after unmount and spies on a warning React no longer prints, so it may pass without the abort guard; the "new search" test does not check that a late Berlin response cannot overwrite London; lines 76–77 handle an error the API layer never throws; `WeatherCard` still checks `weather ?` on success (step-0 narrowing question).
- **Decision & justification:** Pending — student answers the review questions.
- **Concepts explained:** —
- **TODO:** Answer review questions; wire `SearchBar` + `useWeatherSearch` + `WeatherCard` in `App`; check Network in `pnpm dev`; commit step 4.
- **Update (student):**
  - `isAbortError` exported from `src/api/weather.ts`; the hook copy removed — "a second copy is not needed."
  - Unmount test: "would not fail — `result.current` freezes on the last snapshot before unmount."
  - Race test: control Berlin's promise by hand, finish London, then resolve Berlin late and check the state stays London. Written as `createDeferred` test.
  - "Unexpected error" branch called dead code; now the `catch` rethrows non-abort errors.
  - Narrowing done in the hook: `LoadedWeatherLocation = WeatherLocation & { weather: WeatherMetrics }` for `success`; `WeatherCard` no longer checks `weather ?` — "narrow the type right in `WeatherSearchState`."
  - `App` wires `SearchBar` (`isLoading` from `status === 'loading'`) → `useWeatherSearch` → `WeatherCard`; `App.test.tsx` tests the search flow.
- **Review (AI):** 29 tests pass (was 32); lint, type-check, format clean. The hook test file now holds only the race test: success, error, cancellation and unmount tests were removed; hook coverage 88.88% statements, 75% branches (lines 27, 74–75). The rethrow in `catch` turns into an unhandled rejection from `void run(params)`. The race test resolves Berlin and awaits one microtask, which may not let Berlin's chain finish; check by removing the abort guard.
- **Update (student):** Hook tests rewritten: success, geocoding error, forecast error, race (Berlin resolved late, awaited with `setTimeout(0)`), unmount (signal aborted and no forecast `fetch` after unmount). `executeSearch` now stops after geocoding when `signal.aborted`, returning `{ status: 'error', error: 'Aborted' }`. The `catch` sets an "Unexpected error" state again instead of rethrowing. 33 tests pass; type-check and format clean; 1 lint warning (`max-lines-per-function`, race test 55 lines). Hook coverage 92.59% statements, 77.77% branches (lines 74–75 uncovered).
- **Open:** the abort case is encoded as an error state named "Aborted"; lines 74–75 were called dead code but are kept; mutation check of the race test not reported yet.
- **Update (student):**
  - Abort: `signal.throwIfAborted()` after each `await` in `executeSearch` instead of returning `{ status: 'error', error: 'Aborted' }`; the existing `catch` ignores the `AbortError`. The `if (!controller.signal.aborted)` guard in `run` removed.
  - Mutation check: with both guards removed, the race test fails.
  - `pnpm dev` Network matches the prediction: 0 requests on page load, 2 per search.
  - Race test shortened with `mockGeoResponse`/`mockWeatherResponse` factories; lint clean.
- **Review (AI):** The race test now fails (`expected 'loading' to be 'success'`): both `search` calls were moved into one `act`, so React batches them and the effect runs once. Reason for keeping the "Unexpected error" branch still owed.
- **Update (student):** Race test split back into two `act` calls — "two separate `act` calls make the effect run twice and create a real race." Guard `if (!controller.signal.aborted)` before `setState(nextState)` restored — an abort can land between `executeSearch` returning and `setState`. "Unexpected error" state removed; the `catch` now holds an empty `if (!isAbortError(error)) {}` with a comment. 33 tests pass; lint, type-check, format clean; hook 100% statements, 83.33% branches.
- **Concepts explained:** React batches state updates made in the same event (or the same `act`), so two `setParams` calls produce one render and one effect run.
- **Decision & justification:** `catch` without a condition, with a comment that only `AbortError` can reach it — "it shows the reader that exceptions in `executeSearch` come only from a cancel through `AbortController` or `signal.throwIfAborted()`." 33 tests pass; lint, type-check, format clean.
- **TODO:** Commit step 4. Next: step 5, `useState` vs `useReducer` for saved locations.

## 2026-12-15 — Step 5: `useState` vs `useReducer` for saved locations

- **Did:** Decision only; no code yet. Step 4 committed (`b2ecde1`, `64f1795`).
- **Options considered:** `useState` vs `useReducer` for `SavedLocation[]`. Criteria: consistency of add / remove / refresh; expressing each item's `idle → loading → success/error` lifecycle and ruling out impossible transitions; unit-testing the update logic without rendering; fit with per-item refetch (step 6) and `useLocalStorage` (step 7). Reading: `docs/hooks.md` — Basic Hooks (`useState`), Advanced Hooks (`useReducer`); react.dev "Extracting State Logic into a Reducer".
- **Decision & justification:** `useReducer` — "all array transitions are collected in one pure reducer function"; the item lifecycle is explicit actions `REFRESH_START → REFRESH_SUCCESS / REFRESH_ERROR`, "where on `loading` or `error` I control whether the old weather is kept"; "the reducer is a pure synchronous function, so removing an item or moving to `error` is checked by ordinary unit tests"; at step 6 items dispatch events as their requests finish, at step 7 the reducer gets a lazy initial state from `localStorage` and syncs it when the array changes.
- **Concepts explained:** —
- **TODO:** Action set for step 5; where the `id` is generated; duplicate add; where the reducer module lives.
- **Update (student):**
  - Step 5 has only `ADD` and `REMOVE`; `REFRESH_*` deferred to step 6 — "so as not to create dead code without UI and not to lower branch coverage before it is really used."
  - The `id` (`crypto.randomUUID()` or a composite key) is created by the caller before `dispatch`, keeping the reducer pure.
  - Duplicate check by coordinates + units lives both in an `isLocationSaved` selector (UI disables or hides "Save") and as a guard in the `ADD` branch of the reducer.
  - Module `src/state/savedLocations.ts` exports `SavedLocationsAction` (discriminated union), the pure `savedLocationsReducer` and `isLocationSaved`.
  - `id` from `crypto.randomUUID()` (not a composite key); a new item is saved with `status: 'success'` because its weather is already loaded.

## 2026-12-15 — Step 5: code review

- **Did:** Student wrote `src/state/savedLocations.ts` (`ADD` with duplicate guard, `REMOVE`, `isLocationSaved`) with reducer unit tests; `SavedLocations` (empty message, list) and `SavedLocationItem` (name, `WeatherDisplay`, Remove); Save/Saved button in `WeatherCard` driven by `isSaved`; `App` wires `useReducer`, `handleSave` (adds `id` and `status`), `handleRemove`; `App.test.tsx` covers save → list → remove. 39 tests pass; lint, type-check, format clean; total coverage 99.15% statements, 94.66% branches.
- **Options considered:** Review questions: `REMOVE` of a missing `id` returns a new array (test uses `toEqual`, not `toBe`); reducer state is mutable `SavedLocation[]` while the selector takes `readonly`; `SavedLocationItem` now calls `onRemove(id)`, the decomposition said `onRemove()` without arguments; several "Remove" buttons share one accessible name; `SavedLocationItem` has no own tests (its "No weather data" branch is uncovered).
- **Decision & justification:** Pending — student answers the review questions.
- **Concepts explained:** —
- **TODO:** Answer review questions; commit step 5.
- **Update (student):**
  - `REMOVE` returns the original `state` when nothing was removed (`next.length === state.length`); the test now uses `toBe(initial)`.
  - `readonly` on the reducer's parameter and return type — "the compiler will forbid any accidental mutation of the input array." Not applied in the code yet.
  - `SavedLocationItem` calls `onRemove(id)` — a deliberate change from the decomposition: "passing `id` from `SavedLocationItem` lets `SavedLocations` pass down one stable `onRemove` callback."
  - Remove buttons get `aria-label={`Remove ${name}`}`.
  - `SavedLocationItem.test.tsx` added. 41 tests pass; lint, type-check, format clean; 99.15% statements, 96.1% branches.
  - `readonly` attempt: TS4104 "The type 'readonly SavedLocation[]' is 'readonly' and cannot be assigned to the mutable type 'SavedLocation[]'" (readonly parameter, mutable return type); student removed `readonly` — "the compiler did not let it through."
- **Concepts explained:** TS4104 means a readonly value is returned where a mutable type is promised; the parameter and return types must agree.
- **Update (student):** `readonly` restored on both the parameter and the return type of `savedLocationsReducer`. 41 tests pass; lint, type-check, format clean.
- **TODO:** Commit step 5. Next: step 6, per-item refetch (`REFRESH_*` actions, effect per item).

## 2026-12-15 — Tooling: pre-commit hook runs all checks

- **Did:** AI updated `.husky/pre-commit` (tooling, no design choice in app code): `pnpm exec oxfmt --check .` → `pnpm lint` → `pnpm exec tsc --noEmit` → `pnpm test` → `pnpm verify:harness`. Before, pre-commit ran only lint and format; types were checked only in `pnpm build`, tests only on pre-push. Ran the hook once: all checks pass. `pre-push` unchanged.
- **Options considered:** (a) add type-check to pre-commit, keep tests on pre-push; (b) all checks on pre-commit; (c) no change. Criteria: seconds per commit, commit frequency, where catching an error is cheaper.
- **Decision & justification:** (b), starting with the formatter. Declined by student — no reason given; justification owed. Format runs in `--check` mode: a writing `oxfmt` would change files after staging, and those changes would not be in the commit.
- **Concepts explained:** —
- **TODO:** Student's reason for (b).

## 2026-12-15 — Step 6: per-item refetch — decisions

- **Did:** Decisions only; no code yet. Step 5 committed (`9d24187`, `af14f32`); pre-commit tooling committed (`064cc93`).
- **Options considered:** (1) Trigger: click handler fetches directly; click dispatches `REFRESH_START` and an effect reacts to `status === 'loading'`; request object per item. (2) Effect location: inside `SavedLocationItem`, a separate hook, or `App`. (3) Reducer: what `REFRESH_*` do with old `weather`, with an item already `loading`, with a removed item, and where `fetchedAt` is set. Criteria: Feature 6 (effects, cleanup, no duplicate requests), per-item `AbortController`, size of `App`, purity of the reducer. Reading: `docs/hooks.md` — Basic Hooks, Advanced Hooks.
- **Decision & justification:**
  - Pre-commit (from the tooling entry): "one command per commit is more convenient" — justification given.
  - Trigger: click only dispatches `REFRESH_START`; a `useEffect` reacts to the item's `status === 'loading'`; the request runs strictly inside the effect, with a cleanup function.
  - Effect lives inside `SavedLocationItem`; each instance creates its own `AbortController` and calls `abort()` on cleanup (including removal).
  - Old `weather` is kept unchanged in `loading` and `error`.
  - `REFRESH_START` for an item already `loading` returns the original `state` reference.
  - A late response for a removed item: the reducer checks the `id` and returns the unchanged `state`.
  - `fetchedAt` is set only in the API layer (`src/api/weather.ts:118`).
  - Reasons for the trigger, location and old-weather choices not given yet.
- **Concepts explained:** —
- **TODO:** Reasons for trigger/location choices; how the item reports a result to the reducer; what happens to `error` on start and on success; write reducer actions and tests first.
- **Update (student):**
  - Why effect on `status === 'loading'`: it fulfils Feature 6 (request through `useEffect` with cleanup) and blocks duplicates on double click, "since `status` is already `'loading'`". The cleanup `abort()` on `loading → success` is "completely safe, because the request has already finished."
  - `SavedLocationItem` gets explicit props `onRefresh`, `onRefreshSuccess`, `onRefreshError` instead of `dispatch` — "so the item does not know the reducer's structure and actions, and is easy to test."
  - Not answered yet: what `REFRESH_START` / `REFRESH_SUCCESS` do with the `error` field.
- **TODO:** `error` field behavior; effect dependency list and callback stability; then reducer actions + tests.
- **Update (student):**
  - `error`: on `REFRESH_START` the old error disappears at once and the loading indicator shows in its place. `REFRESH_SUCCESS` and the old `weather` on `error`/`loading` as logged above.
  - Effect dependencies: handlers in `App` are wrapped (stable), and `SavedLocationItem` additionally keeps the latest callbacks in `useRef`. Reason not given yet; both mechanisms together are to be justified.
- **TODO:** Why both `useCallback` in `App` and `useRef` in the item; when `ref.current` is updated; then reducer actions + tests.
- **Update (student):**
  - `useRef` for callbacks removed; stable handlers via `useCallback` in `App`, and `onRefreshSuccess` / `onRefreshError` stay in the effect's dependency array.
  - Writing or reading `ref.current` during render is not allowed — "it makes the render unpredictable."
- **Concepts explained:** An effect re-runs when any dependency changes, so a callback recreated on every render aborts and restarts the request; the item now relies on its caller passing stable callbacks.
- **TODO:** Callback signatures (`id` as argument, like `onRemove(id)`); student writes reducer `REFRESH_*` actions + tests.

## 2026-12-15 — Step 6a: reducer `REFRESH_*` review

- **Did:** Student wrote `REFRESH_START` / `REFRESH_SUCCESS` / `REFRESH_ERROR` in `src/state/savedLocations.ts` with tests. 9 tests pass; lint, type-check, format clean. Callback signatures: `onRefresh(id)`, `onRefreshSuccess(id, weather)`, `onRefreshError(id, message)`.
- **Options considered:** Review: the `REFRESH_START` test uses `toEqual` with `...initial[0]`, so it may pass without clearing `error`; `REFRESH_SUCCESS`/`ERROR` apply to an item in any status; merged tests have several reasons to fail.
- **Decision & justification:**
  - Make the `error`-clearing test strict — "`toEqual` with `...initial[0]` misses the case where `error: 'Old error'` is not cleared."
  - Guard `SUCCESS`/`ERROR` with a `status === 'loading'` check (student wrote `if (!target || target.status !== 'loading')`; to confirm it goes into `SUCCESS`/`ERROR`, not `START`, where the condition is reversed).
  - Split the merged tests into 4 separate `it` blocks.
- **Concepts explained:** `toEqual` treats a missing key and `undefined` as equal.
- **TODO:** Apply the three fixes; then `SavedLocationItem` tests first, then the effect.
- **Update (student):** Confirmed: `REFRESH_START` stays unchanged (`status === 'loading'` returns the same `state`); the `status !== 'loading'` guard goes only into `REFRESH_SUCCESS` and `REFRESH_ERROR`.
- **Update (student):** Mutation check done: without `error: undefined` in `handleRefreshStart`, the assertion `expect(next[0]?.error).toBeUndefined()` fails with "expected 'Old error' to be undefined". Merged tests split into separate `it` blocks. `SUCCESS`/`ERROR` guard `status !== 'loading'` added; `START` unchanged.
- **TODO:** Commit step 6a. Step 6b: `SavedLocationItem` tests first, then the effect with `AbortController` and the Refresh button; wire `App`.
- **Update (student):** Effect in `SavedLocationItem` reads `status`, `id`, `latitude`, `longitude`, `units`, `onRefreshSuccess`, `onRefreshError`; all go into the dependency array. `abort()` on an already finished controller is a safe no-op. Unmount test: resolve a deferred `fetch` after `unmount()` and check `onRefreshSuccess` was not called.
- **TODO:** Student writes `SavedLocationItem` tests (red first); mutation-check the unmount test by removing the abort/guard.

## 2026-12-16 — Note: pace of the session

- **Note:** Student asked to speed up and whether the coach's questions could be dropped. Design decisions stay with the student; agreed format: all questions of a step in one batch, one-line answers, no optional review questions.

## 2026-12-16 — Step 6b: mutation check of the unmount test

- **Did:** Student predicted both results; AI ran the two mutations and restored the file. (a) without `controller.abort()`: `expect(signals[0]?.aborted).toBe(true)` fails. (b) without the `if (controller.signal.aborted) return;` guard: `expect(onRefreshSuccess).not.toHaveBeenCalled()` fails. Both predictions matched.
- **TODO:** Step 7 decisions (`useLocalStorage`).

## 2026-12-16 — Step 7: `useLocalStorage` — decisions

- **Did:** Decisions only; no code yet. Step 6b committed (`56d9e70`).
- **Options considered:** (1) Generic hook vs one for `SavedLocation[]`. (2) How the hook connects to `useReducer` with one source of truth. (3) Corrupted data in storage. (4) Where restored items get `status: 'idle'`. Reading: `docs/hooks.md` — Custom Hooks.
- **Decision & justification:** Declined by student — justification owed. Chosen: generic hook; `savedLocations` passed from `useLocalStorage` into the reducer; `try/catch` returning `initialValue` silently, no console output; `status: 'idle'` and `error: undefined` set in a domain parser/initializer.
- **Concepts explained:** —
- **TODO:** Who holds the state and who writes to storage; valid JSON with a wrong shape; how the generic hook gets the domain parser.
- **Update (student):** `useLocalStorage` is the only holder of the state; `dispatch(action)` calls `setStoredLocations((prev) => savedLocationsReducer(prev, action))`. `JSON.parse('{"a":1}')` does not throw, so `.map` in `SavedLocations` would fail with a `TypeError`. The hook takes an optional third argument `parse?: (raw: unknown) => T`, "so the generic hook does not know about `SavedLocation`". `parseSavedLocations(raw)` in `src/state/savedLocations.ts` checks `Array.isArray` and the required fields of each item, drops broken records (`[]` for a non-array) and sets `status: 'idle'`.
- **TODO:** Student writes tests (red first), then the hook and the parser; keep the setter stable for the refresh effect.

## 2026-12-16 — Step 7: code review

- **Did:** Student wrote `src/hooks/useLocalStorage.ts`, `parseSavedLocations` in `src/state/savedLocations.ts`, the `useSavedLocations` wiring in `src/App.tsx`, and tests for all three. 61 tests pass; lint and type-check clean; coverage 97.97% statements, 91.24% branches. AI ran `oxfmt` on two files (formatting only).
- **Options considered:** Review limited to bugs and requirement violations; none found.
- **TODO:** Step 8, Error Boundary.

## 2026-12-16 — Step 8: Error Boundary — decisions

- **Did:** Decisions only; no code yet. Step 7 committed (`f1e479f`).
- **Options considered:** (1) Fallback content. (2) Where and how to log. (3) Where the test button's `throw` happens. (4) What the tests check and how to keep their output clean. Reading: `docs/README.md` — Error Boundary link.
- **Decision & justification:** Declined by student — justification owed. Chosen: fallback "Something went wrong while displaying the weather" with the reset button decided earlier; `console.error(error, info.componentStack)` only inside a lifecycle method; `throw` during render of a child inside `ErrorBoundary`; tests check the fallback, the `console.error` call and the restored UI after reset.
- **TODO:** Student writes tests (red first), then `ErrorBoundary`, the test button and the break flag.

## 2026-12-16 — Step 8: code review

- **Did:** Student wrote `src/components/ErrorBoundary.tsx` with tests, the `shouldCrash` prop on `WeatherCard`, the crash button and flag in `src/App.tsx`, and an app-level recovery test. 64 tests pass; lint, type-check, format clean; coverage 98.12% statements, 91.54% branches.
- **Options considered:** Review limited to bugs and requirement violations; none found. The code logs `console.error(error, info)`, while the decision named `info.componentStack`; both include the component stack.
- **TODO:** Step 9: deploy and PR into `functional-components`.

## 2026-12-16 — Step 9: deployment

- **Did:** Student chose GitHub Pages, added `deploy.yml` and `base` in `vite.config.ts`. AI then found that the course workflow on `main` already publishes the module to `https://urazof.github.io/rs-react/functional-components/` after a green CI run; the site and its script answer 200. An own deploy workflow would replace the whole site. AI's earlier deployment advice missed this workflow.
- **Decision & justification:** GitHub Pages. Declined by student — justification owed.
- **TODO:** Remove `deploy.yml` and `base`; update the PR description.

## 2026-12-16 — Styling

- **Did:** AI wrote `src/styles.css` (plain CSS) on the student's request and imported it in `src/main.tsx`.
- **Options considered:** One column vs two; light, dark or system theme; phone layout or not.
- **Decision & justification:** One centered column, system theme, media query for phones. Declined by student — justification owed.
- **Concepts explained:** A `workflow_run` workflow runs from the default branch (`main`) after `CI` succeeds on the module branch.

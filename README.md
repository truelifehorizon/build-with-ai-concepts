# RxJS Operators & the Search Pattern — Build with AI: Concepts (RxJS 2)

Playlist: **rxjs** · Branch: `rxjs/rxjs2-operators-the-search-pattern-build-with-ai-conce`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

Canonical contract: `BookDto` is exactly `id`, `title`, `authorId` (camelCase, as returned by `GET /api/books`). Create/update send `title` (required, max 200) + `authorId` (>= 1) only, no `id`. Angular 22 standalone, `inject()`, async pipe; `map` trim, `debounceTime(300)`, `distinctUntilChanged`, `switchMap` cancellation, `catchError` **inside** `switchMap`.

Blank rule: a blank term loads the full catalogue (`GET /api/books`, no title parameter). An empty result list is `200 []` — a friendly empty state, never 404, no Retry button. Only a real request failure shows error + Retry, and Retry merges in after `distinctUntilChanged` so the same term can repeat on purpose.

## Copy-paste AI prompts for your own project

### RxJS2-P0 · Predict first (the on-screen prompt)
```text
Predict first: terms d, du and dune arrive 50 milliseconds apart, then typing stops. The pipe is debounceTime(300), distinctUntilChanged, then switchMap to GET /api/books?title=term. 1) How many requests are sent, and for which term? 2) The dune request then fails: where must catchError sit so the next term still searches, and what state does the UI show? Explain each operator in plain language.
```
Acceptance checks: one request, for dune, after the 300 millisecond pause; catchError inside switchMap so the failure becomes an error state with Retry and the next term still searches; empty results would be a friendly 200 empty list with no Retry.

### RxJS2-P1 · Explain the race first (design)
```text
Explain first, no code yet. I am building a book search in Angular 22: typing emits terms, and each term loads from GET /api/books with a title query parameter, returning BookDto objects with exactly id, title and authorId. A blank term loads the full catalogue with no parameter. Tell me which operators, in what order, stop a request per keystroke, repeat terms, and a slow old response overwriting newer results. Name and justify the flattening policy. Wait for approval. Format example: debounceTime(300) waits for a pause, so d, du, dune becomes one settled term.
```
Acceptance checks: map trim, debounceTime(300), distinctUntilChanged, switchMap named in order with one-phrase jobs; mergeMap rejected with the race explained; blank-term rule restated exactly; no invented BookDto fields.

### RxJS2-P2 · Build the search stream (build)
```text
Context: Angular 22 standalone component, library example, BookDto type (id: number, title: string, authorId: number), HttpClient injected with inject. Task: build BookSearch with a nonNullable search FormControl: valueChanges starts empty, map trims, debounceTime(300), distinctUntilChanged, then switchMap to GET /api/books with a title parameter, or no parameter for a blank term. Model a SearchState union: loading, results, empty, error. catchError inside switchMap returns an error state, startWith a loading state; render with async pipe and @switch, tracking by id. Explain first, wait for approval, then code. Acceptance checks: no nested subscribe, no catchError outside switchMap, an empty list shows a friendly message with no Retry, only a real failure shows Retry, and Retry can repeat the same term.
```
Acceptance checks: canonical BookDto only; blank loads full catalogue; catchError inside; loading/results/empty/error states distinct; Retry bypasses distinctUntilChanged on purpose; async pipe owns the subscription.

### RxJS2-P3 · Prove cancellation (verify)
```text
Context: my Angular 22 book search uses debounceTime(300), distinctUntilChanged and switchMap to GET /api/books with a title parameter. Task: give me a step-by-step DevTools Network check proving cancellation: what I type, the pause, which request shows cancelled, which single live request remains, and the JSON response contents. Then what I would see with no debounce, and with mergeMap instead of switchMap. Do not change code. Acceptance checks: every step names an observable result in the Network panel or the page, and the response fields are exactly id, title and authorId.
```
Acceptance checks: cancelled du request and one live dune request named; missing-debounce and mergeMap symptoms distinguished; response shape canonical.

### RxJS2-P4 · Audit generated search code (review)
```text
Review only, do not change code yet. Check my pipe for: (1) no debounceTime; (2) distinctUntilChanged before trim/debounce; (3) mergeMap/concatMap/exhaustMap where switchMap belongs; (4) catchError outside switchMap; (5) nested subscribe; (6) empty 200 list treated as error or given Retry; (7) manual subscription, no takeUntilDestroyed; (8) two async pipes on one cold HTTP stream, no shareReplay. For each fault, quote the line, explain the user-visible symptom, and propose the smallest fix. Wait for my decision before editing.
```
Acceptance checks: every fault quoted with symptom and smallest fix; empty-versus-error distinction enforced; no code changed before approval.

### RxJS2-P5 · Explain it back (learn)
```text
Explain my search stream back to me as a beginner: trace d, du, dune 50 milliseconds apart through map, debounceTime(300), distinctUntilChanged and switchMap, when each marble emits and which request is sent. Then trace a failed request through catchError inside switchMap, and a blank term loading the full catalogue. Flag anything you cannot explain.
```
Acceptance checks: marbles traced with timings; one dune request; failure becomes an error state while the outer stream survives; blank rule traced; unexplained lines flagged, not glossed over.

## Worked example
Terms `d`, `du`, `dune` arrive 50 ms apart: `debounceTime(300)` emits only `dune` after the pause, so one request is sent, `GET /api/books?title=dune`, returning `200` + a JSON list of BookDto (`id`, `title`, `authorId`). Typing `du`, pausing, then `dune` cancels the slow `du` request in DevTools; only the `dune` request stays live. A failed request becomes an error state with Retry while the outer stream keeps listening; a search with no matches returns `200 []` and shows "No books match" with no Retry.

Practice files: `practice/book.dto.ts`, `practice/book-search.ts`, `practice/BooksController.cs` (hand-reviewed, not compiled in CI yet).

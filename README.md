# Angular Architecture & Testing: Feature Folders, Smart/Presentational, Fakes — Build with AI: Concepts (Angular 6)

Playlist: **angular** · Branch: `angular/angular6-angular-architecture-testing-feature-folders-sm`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

Canonical contract: `BookDto { id, title, authorId }`, `CreateBookDto { title, authorId }`,
`GET /api/books` (empty list is `200 []`, never 404), `GET /api/books/{id}` (missing id is
`404`, detail page shows "Book not found." with NO Retry), list error shows
"Could not load books." + Retry.

## Copy-paste AI prompts for your own project

### Angular6-P0 · Predict first (on-screen prompt)

```text
Predict first: my BookCard test passes alone, but BookListPage shows blank with a fake BooksApi returning two books. 1) Which boundary is broken: input, output, provider, or rendering? 2) What fake data shape must getBooks return? 3) Which assertion proves Dune and Emma rendered? Explain step by step, canonical BookDto only.
```

Acceptance checks: Answer names the broken boundary first; fake returns canonical BookDto data (id, title, authorId); assertion checks Dune and Emma in rendered text.

### Angular6-P1 · Feature folder design (setup/design)

```text
Context: Angular 22, library books feature, /api/books, BookDto id, title, authorId. Explain first, no code: propose features/books (pages, components, data, models), shared for reusable UI only, core for app-wide infrastructure; justify each folder in one line, state dependency direction, and flag any shared promotion plus its second real use. Example: data/books-api.ts, the only file that knows the address. Wait for approval.
```

Acceptance checks: Shared/core never import the feature; no type folders; promotion needs a second real use.

### Angular6-P2 · Smart page + presentational card (build)

```text
Context: approved layout, Angular 22 standalone, OnPush, zoneless, Signals. Build presentational BookCard (required BookDto input, selected output, title and authorId, no HTTP or router) and smart BookListPage (injects BooksApi, books/loading/error signals, handles selected). States: loading, error with Retry, empty No books yet, cards. Data down, events up. Explain boundaries first, then code.
```

Acceptance checks: Card renders from one input alone; empty list is success, never 404; error state has Retry.

### Angular6-P3 · Data service owns HTTP (build)

```text
Context: Angular 22 HttpClient, BookDto id, title, authorId, CreateBookDto title, authorId. Write data/books-api.ts as the only address owner: getBooks GET /api/books, getBook(id) GET /api/books/id, createBook posts CreateBookDto. Components never build URLs or headers. Explain why this is the seam page tests fake.
```

Acceptance checks: Only BooksApi contains the /api/books address; return types are canonical.

### Angular6-P4 · Component + page tests with fakes (build/verify)

```text
Context: Angular 22, Vitest, zoneless. Card test: TestBed imports BookCard, provideZonelessChangeDetection, setInput Dune id 1 authorId 7, await whenStable, expect Dune rendered, subscribe to selected, click, expect same book emitted. Page test: fake BooksApi of Dune and Emma, expect both; empty shows No books yet, no Retry; throwError 500 shows Could not load books plus Retry and Retry reloads. Detail 404: Book not found, no Retry. Visible behaviour only. Explain first.
```

Acceptance checks: All four lanes asserted: 200, 200 empty, error plus Retry, detail 404 no Retry.

### Angular6-P5 · Service, guard and e2e tests (build/verify)

```text
Context: BooksApi, core authGuard, Playwright. (1) Service: provideHttpClient plus provideHttpClientTesting, HttpTestingController; GET expectOne, assert GET, flush Dune and Emma; POST assert body Emma authorId 8, flush 201; flush 500, assert error; afterEach verify. (2) Guard: fake Auth signedIn false gives UrlTree /login via runInInjectionContext; true gives true. (3) Playwright smoke: page.route mock labelled, open /books, expect Books heading and Dune. Explain what each level proves.
```

Acceptance checks: No real server in unit tests; mocked e2e labelled; coverage not treated as correctness.

## Worked example
`GET /api/books` gives `200` + `[{ id: 1, title: "Dune", authorId: 7 }, { id: 2, title: "Emma", authorId: 8 }]`;
empty catalogue gives `200 []`; `GET /api/books/999` gives `404`.

## Practice layout
- `practice/src/app/features/books/` — pages, components, data, models, specs beside code
- `practice/src/app/core/` — `auth.ts`, `auth-guard.ts` + spec
- `practice/e2e/books.spec.ts` — Playwright smoke; the API response is a labelled mock

Hand-reviewed, not compiled/run in the authoring environment. Run with Angular 22:
`ng test` (Vitest) for unit/component specs, Playwright for `practice/e2e/`.

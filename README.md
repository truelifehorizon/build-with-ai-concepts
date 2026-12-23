# Angular Architecture & Testing: Feature Folders, Smart/Presentational, Fakes — Build with AI: Concepts (Angular 6)

Playlist: **angular** · Branch: `angular/angular6-angular-architecture-testing-feature-folders-sm`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

## Copy-paste AI prompts for your own project
### Angular6-P1 · Feature folder design (setup/design)

```text
Context: Angular 22, library books feature talking to /api/books. Explain
first, no code: propose a feature-folder layout (features/books with pages,
components, data, models; shared for reusable UI only; core for app-wide
infrastructure) and justify each folder in one line. Flag anything you would
promote to shared and what second real use would justify it. Worked example:
"data/books-api.ts - the only file that knows the /api/books address."
Wait for approval before generating files.
```

### Angular6-P2 · Smart page + presentational card (build)

```text
Context: approved layout from P1. Task: build BookCard as presentational
(book = input.required<Book>(), selected = output<Book>(), no HTTP, no
router) and BookListPage as smart (injects BooksApi, holds books/loading/
error signals, handles selected). Data down through inputs, events up through
outputs. Acceptance: the card renders from a single input in isolation; the
page shows loading, then books, or an error with retry. Explain each boundary
first, then code.
```

### Angular6-P3 · Data service owns HTTP (build)

```text
Context: Angular 22, HttpClient. Task: write data/books-api.ts as the only
place that knows the address: getBooks() returns http.get<Book[]>('/api/books')
and createBook(book: Omit<Book, 'id'>) posts to the same address. Components
must not build URLs, set headers, or unwrap responses; any API-to-model
mapping happens in this service. Explain first why this is the seam tests fake.
```

### Angular6-P4 · Component + page tests with fakes (build)

```text
Context: BookCard (input/output) and BookListPage (injects BooksApi). Task:
write tests - (1) card: TestBed imports [BookCard], setInput('book',
{ id: 1, title: 'Dune', pages: 412 }), detectChanges, expect rendered text to
contain 'Dune', subscribe to selected, click the button, expect the same book
emitted; (2) page: provide a fake BooksApi via
{ provide: BooksApi, useValue: { getBooks: () => of([...two books]) } },
expect both titles rendered; then an error fake (throwError) and expect an
error message with retry, not a blank page. Test visible behaviour, not
private fields. Explain first.
```

### Angular6-P5 · HTTP service tests (build/verify)

```text
Context: BooksApi using HttpClient against /api/books. Task: test it with
provideHttpClient() + provideHttpClientTesting() and HttpTestingController:
GET test subscribes, expectOne('/api/books'), assert method GET, flush a known
list, assert the subscriber received it; POST test asserts method POST and
request.body equals the sent book before flushing 201; error test flushes 500
and asserts the error reaches the subscriber. afterEach(() => http.verify()).
No real server. Worked example: req.flush([{ id: 1, title: 'Dune',
pages: 412 }]). Explain each assertion first.
```

### Angular6-P6 · On-screen prompt (full form)

```text
Design an Angular 22 library books feature with feature folders, a smart page,
a presentational book card, and a books API service for /api/books. Then write
tests: the card from inputs and outputs, the page with a fake API service, and
the service with HTTP testing. Explain each boundary first.
```


## Worked example
`GET /api/books/1` → `200` + BookDto JSON · missing id → `404` · empty list → `200 []` (never 404).

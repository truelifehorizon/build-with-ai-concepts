# RxJS Observables and Subjects: Values Over Time — Build with AI: Concepts (RxJS 1)

Playlist: **rxjs** · Branch: `rxjs/rxjs1-observables-subjects-build-with-ai-concepts`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

Canonical contract: `BookDto` is exactly `id`, `title`, `authorId` (camelCase, as returned by `GET /api/books`). Create/update send `title` + `authorId` only, no `id` (title required, max 200; authorId at least 1). Angular 22 standalone, zoneless, OnPush; `inject(HttpClient)`; cold `books$` (no request until subscribed, two subscribes = two requests); loading cleared in `finalize`; `takeUntilDestroyed` with `DestroyRef`; private `BehaviorSubject` exposed via `asObservable()`. An empty list is `200 []` success, never 404, and gets no Retry; an error gets Retry; 404 belongs to one missing book on a detail page, with no Retry.

## Copy-paste AI prompts for your own project

### RxJS1-P0 · Predict first (the on-screen prompt)
```text
Predict first: a BehaviorSubject starts at 'dune', then emits 'hobbit', then a new subscriber arrives, then it emits 'emma'. 1) What does the new subscriber receive, in order? 2) How is that different from a plain Subject? 3) Write the Angular 22 BookSearchService with a private BehaviorSubject for the search term, searchTerm$ exposed with asObservable(), and setSearchTerm(term: string). Explain each line.
```
Acceptance checks: new subscriber receives hobbit first (the current value), then emma; a plain Subject would give it only emma; private BehaviorSubject, searchTerm$ via asObservable(), typed setSearchTerm, each line explained.

### RxJS1-P1 · Explain the streams first (design)
```text
Explain first, no code yet. Angular 22 library page; GET /api/books returns BookDto (exactly id, title, authorId). I need a cold HttpClient Observable for the list and shared current search-term state. Tell me: when does the request run, what if two components subscribe, which subject holds the current term and why, who may emit, and what ends each subscription. Draw marbles for the request and a late search-term subscriber. Wait for approval before code.
```
Acceptance checks: request runs on subscribe, two subscribes give two requests; BehaviorSubject chosen for current value; subject private with asObservable(); an ending named for every subscription; marbles drawn.

### RxJS1-P2 · Build the services (build)
```text
Context: Angular 22, standalone zoneless app, library example, BookDto type (id: number, title: string, authorId: number). Task: create BooksService with inject(HttpClient) exposing a readonly books$ Observable of a BookDto list from GET /api/books, plus a getBook(id: number) method for one book; and BookSearchService with a private BehaviorSubject of string starting empty, searchTerm$ exposed with asObservable(), setSearchTerm(term: string), and a currentSearchTerm method returning the current value. Explain cold versus hot first, wait for approval, then code. Acceptance checks: no subscribe inside either service, the subject itself is never public, no field beyond id, title, authorId appears.
```
Acceptance checks: inject(HttpClient), no service-side subscribe; private BehaviorSubject with asObservable(); typed methods; canonical BookDto only.

### RxJS1-P3 · Build the list page states (build)
```text
Context: Angular 22 standalone OnPush BooksPage, BooksService.books$ (Observable of a BookDto list; id, title, authorId), signals for books, loading, error. Load on creation and on Retry; clear loading with finalize (complete, error, unsubscribe); end with takeUntilDestroyed and DestroyRef. States: loading; else if error, message plus Retry; else @for tracked by book.id with @empty showing No books yet. Explain first why empty is a 200 empty-array success with no Retry. Checks: loading never stays on after error; no detail 404 handling for the list.
```
Acceptance checks: finalize clears loading on all endings; takeUntilDestroyed with DestroyRef; loading, error plus Retry, list, @empty states separate; empty list never treated as 404.

### RxJS1-P4 · Audit subscriptions and subjects (review)
```text
Review only, do not change code yet. Check for: (1) double subscribe to a cold HttpClient Observable; (2) loading cleared on complete, not error; (3) never-completing sources (interval, fromEvent, subjects) with no unsubscribe or takeUntilDestroyed; (4) public Subject instead of private plus asObservable(); (5) plain Subject for current state a late subscriber needs; (6) empty list treated as error or 404, not 200 empty-array success; (7) BookDto fields beyond id, title, authorId. Quote each fault, explain the symptom, propose the smallest fix. Wait for my decision.
```
Acceptance checks: every fault quoted with symptom and smallest fix; duplicate cold subscribes, loading, leaks, public subjects, empty-list handling and invented fields all checked; no code changed before approval.

### RxJS1-P5 · Explain it back with marbles (learn)
```text
Explain my BooksService, BookSearchService and BooksPage back to me as if I am a beginner. Draw a marble diagram for each stream: the book list request (when it starts, what next, error and complete look like), the search term (including what a late subscriber receives first), and any interval or fromEvent stream. Name who subscribes, who can emit, and what ends each subscription. Flag anything you cannot explain from the code alone.
```
Acceptance checks: marbles for every stream; subscriber, emitter and ending named each time; unexplained lines flagged, not glossed over.

## Worked example
`GET /api/books` returns `200` + a JSON list of BookDto (`id`, `title`, `authorId`); creating `books$` sends nothing, subscribing sends one request, subscribing again sends a second. An empty catalogue returns `200 []` and the page shows "No books yet." with no Retry; a failed load shows "Load failed." with Retry, and `finalize` clears loading either way. A `BehaviorSubject` that starts at `'dune'`, emits `'hobbit'`, then gains a subscriber gives that subscriber `'hobbit'` first, then `'emma'` when it is emitted; a plain `Subject` would give it only `'emma'`.

Practice files: `practice/book.dto.ts`, `practice/books.service.ts`, `practice/book-search.service.ts`, `practice/books-page.ts`, `practice/observable-examples.ts` (hand-reviewed, not compiled in CI yet).

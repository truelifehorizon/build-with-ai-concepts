# Signals, Errors & Cleanup: toSignal, catchError, takeUntilDestroyed — Build with AI: Concepts (RxJS 3)

Playlist: **rxjs** · Branch: `rxjs/rxjs3-signals-errors-cleanup-build-with-ai-concepts`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

Canonical contract: `BookDto` is exactly `id`, `title`, `authorId` (camelCase, as returned by `GET /api/books`). Create/update send `title` + `authorId` only, no `id`. Angular 22 standalone, zoneless, OnPush, `inject()`. Signals hold state; observables handle timing and cancellation; `toSignal`/`toObservable` bridge them. `catchError` sits inside `switchMap`; an empty list is `200 []` success (never 404, no error message), a list failure shows an error with Retry, and a missing detail is `404` with no Retry. Retry is for reads only, capped, and never retries 400/401/403/404.

## Copy-paste AI prompts for your own project

### RxJS3-P0 · Predict first (the on-screen prompt)
```text
Predict first: catchError sits outside switchMap in a search pipe and the first request returns 500. 1) What happens when the user types a new term? 2) Move catchError so the search survives, set an error signal, and return an empty list for that one failed search. 3) Explain why an error ends a subscription for good. Explain in plain language.
```
Acceptance checks: new term does nothing because the error terminated the outer subscription; catchError moved inside switchMap, error signal set, of([]) recovery for that search only; termination explained plainly.

### RxJS3-P1 · Explain the boundary first (design)
```text
Explain first, no code yet. Angular 22 (standalone, zoneless, OnPush, inject()): search term, loading flag, error message, book list from GET /api/books (BookDto: exactly id, title, authorId). Which belong in signals, which in observables, where do toSignal/toObservable sit, and who unsubscribes each subscription? Wait for approval. Format example: Signal: term, loading, error. Stream: debounced search. Bridge: toObservable(term) into switchMap, toSignal for the list.
```
Acceptance checks: state in signals, timing in streams; every subscription has a named ending; no invented BookDto fields.

### RxJS3-P2 · Build the interop search (build)
```text
Context: Angular 22 standalone zoneless OnPush, inject(), BooksService.searchBooks(term) returns Observable of BookDto array (id, title, authorId). Task: term/loading/error signals; books as toSignal over toObservable(term), debounceTime(300), distinctUntilChanged, switchMap, initialValue empty array. catchError INSIDE switchMap: set error signal, return of([]) for that search. finalize clears loading. Template: loading, error with Retry re-running the same term, list track book.id, No books yet. in @empty. Explain placement first, then code. Checks: 500 then new term still searches; 200 [] shows empty, no error; loading false after success and failure.
```
Acceptance checks: inner catchError; error state separate from 200 []; finalize on both paths; Retry re-triggers; track book.id.

### RxJS3-P3 · Retry and cleanup, honestly (build)
```text
Context: Angular 22, BooksService HttpClient /api/books, BookDto id/title/authorId, create/update title+authorId no id. Task: retry GET list only, count 2, delay 500ms then 1000ms, never retry 400/401/403/404 (inspect error in delay). No POST retry. Replace destroy-subject with takeUntilDestroyed/DestroyRef; DestroyRef.onDestroy for a resize listener. Explain before applying. Checks: 404 detail = one request; 401 sign in once, 403 never loops; destroy ends interval.
```
Acceptance checks: retry reads only, capped, status-inspected; POST untouched; takeUntilDestroyed with correct injection context; onDestroy for the listener.

### RxJS3-P4 · Audit for leaks and dead streams (review)
```text
Review only, do not change code yet. Check for: (1) every subscribe completes itself or cleanup via toSignal/async pipe/takeUntilDestroyed; (2) catchError outside switchMap; (3) POST retry, uncapped retry, retrying 404/401/403; (4) loading cleared only on success, not finalize; (5) requireSync on HTTP, toSignal no initialValue/undefined handling; (6) take(1)/firstValueFrom on a stream that may never emit; (7) one cold observable in several async pipes. Quote each fault, symptom, smallest fix. Wait for my decision.
```
Acceptance checks: every fault quoted with symptom and smallest fix; outer catchError and blind retry flagged; no code changed before approval.

### RxJS3-P5 · Explain it back and test the endings (learn)
```text
Explain my books page to a beginner: trace a keystroke (input signal, toObservable, debounce, switchMap, rendered list), a 500 (catchError, finalize, Retry), and destroy (every subscription ending). Then tests: fake service Subject for success/error, HttpTestingController for the service, proof 404 detail is not retried. Flag anything unexplained.
```
Acceptance checks: keystroke, error and destroy traced end to end; fake-subject and HttpTestingController tests cover success, empty, error and no-retry 404.

## Worked example
Typing "dune" sets the `term` signal; `toObservable` emits asynchronously, debounce and distinct collapse the keystrokes, and `switchMap` searches. A `500` is caught inside `switchMap`: the error signal shows "Search failed." with a Retry button, `finalize` clears loading, and the next keystroke still searches because the outer stream never terminated. A `200 []` instead renders "No books yet." with no error. `GET /api/books/99` returning `404` renders "Book not found." with no Retry and exactly one request. Destroying the page ends the interval subscription via `takeUntilDestroyed` and removes the resize listener via `DestroyRef.onDestroy`.

Practice files: `practice/book.dto.ts`, `practice/books.service.ts`, `practice/books-page.ts`, `practice/book-detail.ts`, `practice/books.spec.ts` (hand-reviewed, not compiled in CI yet).

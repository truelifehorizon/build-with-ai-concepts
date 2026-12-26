# Angular Signals and httpResource: Loading, Error, Empty, List — Build with AI: Concepts (Angular 2)

Playlist: **angular** · Branch: `angular/angular2-angular-signals-httpresource-loading-error-empt`

Watch the video, predict first, try the prompts below with your AI tool, compare with `practice/`, then verify.

Canonical contract: `BookDto { id, title, authorId }` from `GET /api/books`;
`CreateBookDto { title, authorId }` (no id) for the add-book write.
Angular 22 standalone, zoneless, OnPush. Practice code is hand-reviewed
against the Angular 22 httpResource API, not compiled here.

Rules that matter:
- Branch order: loading, error + Retry, empty, list.
- Empty list is 200 with `[]`: success, never a 404, no Retry.
- Detail 404 (one missing book) shows "Book not found.", no Retry.
- Reading `value()` in the error state throws; guard with `error()`/`hasValue()`.
- `error()` is `Error | undefined`; read the HTTP number from `statusCode()`.
- Immutable updates only; computed derives, effect only touches the outside world.

## Copy-paste AI prompts for your own project

### Angular2-P0 · Predict first (the on-screen prompt)
```text
Predict first: GET /api/books returns 200 with an empty array, then later the request fails. 1) What should the page show each time? 2) Which branch gets a Retry button, and why? 3) Why is the empty list not a 404? Explain step by step, then show the Angular 22 httpResource template branches in order.
```
Acceptance checks: empty list shows a friendly empty message with no Retry because 200 with an empty array is success; failed request shows an error message with Retry calling reload; 404 belongs to one missing book, not to an empty list; branches in loading, error, empty, list order.

### Angular2-P1 · Design the state homes first
```text
Explain first, no code yet. Design state for an Angular 22 standalone, zoneless, OnPush library page: a search box, a book list loaded from GET /api/books as BookDto items with id, title and authorId, a filtered view, and an add-book form posting a CreateBookDto with title and authorId. For each piece of state name its home (local signal, httpResource, computed, effect, shared service, server) and why. List template branches in order, including the successful empty list and which branch gets Retry. Wait for approval.
```
Acceptance checks: search is a local signal, loaded books live in httpResource, filtered list is computed and never stored, effect only for outside-world side effects, server stays source of truth; empty branch has no Retry, error branch does.

### Angular2-P2 · Load the list with httpResource
```text
Context: Angular 22 standalone zoneless OnPush component, BookDto type with id, title and authorId, provideHttpClient() in app.config.ts. Task: load GET /api/books with httpResource and defaultValue as an empty array, add a search signal and a computed filteredBooks that returns an empty array when the resource has no value, and render four branches in this order: isLoading shows Loading books; error shows Could not load books plus a Retry button calling reload; value length zero shows No books yet, which is a successful 200 with an empty array, not an error and not a 404; otherwise a for loop over filteredBooks tracked by book.id, with an empty branch saying No books match your search. Explain first why loading is checked before empty and why value must not be read in the error state. Then code. Checks: blocked API shows error plus Retry; empty array shows No books yet, no Retry; typing filters with no new requests.
```
Acceptance checks: branches in exact order; error checked before value; empty-library and no-search-match messages distinct; no subscribe for the read; immutable values only.

### Angular2-P3 · Detail view where 404 belongs
```text
Context: Angular 22, GET /api/books/{id} returns one BookDto or 404. Task: add selectedId as a signal of number or null starting at null, an httpResource that returns undefined (no request, status idle) while selectedId is null and the detail address otherwise, and a notFound computed from statusCode() === 404. Note error() is typed as Error or undefined, so read the HTTP number from statusCode(), not from error. Branches: Choose a book; loading; Book not found, no Retry; other error with Retry; title. Explain why 404 fits here, not an empty list, and stale-request cancellation. Then code.
```
Acceptance checks: no request before selection; missing id shows Book not found without Retry; other errors keep Retry; stale request cancelled so old response cannot overwrite the new book.

### Angular2-P4 · Add-book write plus reload, and audit
```text
Context: Angular 22 BookList with httpResource books and an addError signal. Task: add(dto) posts a CreateBookDto (title and authorId, no id) to /api/books with HttpClient; on success call books.reload(); on error set addError and show it without clearing the list. httpResource stays read-only and subscribe is used only for this once-on-click write. Then audit the component for: signals read without parentheses, in-place mutation, effects deriving state, empty list treated as error or 404, value read before checking error, and writes that forget reload. Explain first, then code.
```
Acceptance checks: after a successful add the list refetches and shows the new book; a failed add keeps the list and shows the message; audit names each fault with the exact line.

### Angular2-P5 · Quiz me: which state is it?
```text
Quiz me on Angular signals and httpResource, one question at a time, and wait for my answer before revealing the correct one. Use a library API, GET /api/books, BookDto with id, title and authorId. Cover: predict loading, 200 with books, 200 empty, 500, detail 404; signal vs computed vs effect; value throwing in error state; reload, reactive params, cancellation; POST via HttpClient plus reload. Score me and re-ask misses.
```
Acceptance checks: questions one at a time; predictions asked before answers; empty-versus-error and list-versus-detail 404 covered; final score plus re-ask of misses.

## Practice files

- `practice/book-list.ts` — search signal, httpResource list, computed filter, four branches, add-book POST + reload.
- `practice/book-detail.ts` — reactive selectedId, idle with no request, cancellation, 404 with no Retry.

Next: Angular 3, Routing, lazy loading and guards.

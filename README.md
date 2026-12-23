# Angular Signals & httpResource: Loading, Error, Empty, List — Build with AI: Concepts (Angular 2)

Playlist: **angular** · Branch: `angular/angular2-angular-signals-httpresource-loading-error-empt`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

## Copy-paste AI prompts for your own project

### Angular2-P1 · Design the state homes first (design)
```text
Explain first, no code yet. Library page in Angular 22: a search box, a book
list loaded from GET /api/books, a filtered view, and a Borrow button per book
(POST /api/books/{id}/borrow). For each piece of state, name its home —
local signal, httpResource, computed, shared service signal, or server — and
why. List the exact template branches in order, including what a successful
empty list (200 with []) shows. Wait for my approval before coding.
Worked example: "Search text: local signal. Loaded books: httpResource.
Filtered list: computed, never stored."
```

### Angular2-P2 · Load the list with httpResource (build)
```text
Context: Angular 22 standalone OnPush component, Book type (id, title, author,
available), provideHttpClient() in app.config.ts. Task: load GET /api/books
with httpResource and defaultValue [], and render four branches in this order:
isLoading -> "Loading books…"; error -> "Could not load books." plus a Retry
button calling reload(); value().length === 0 -> "No books yet." (this is a
successful 200 with [], not an error and not a 404); otherwise @for over the
books tracked by book.id. Explain first why loading must be checked before
empty, and why value() must not be read in the error state. Then code.
Acceptance checks: blocking the API shows error + Retry; returning [] shows
"No books yet."; Retry after unblocking shows the list.
```

### Angular2-P3 · Add search with signal + computed (build)
```text
Context: the Angular 22 BookList from the httpResource step. Task: add a
search signal bound to a text input and a computed filteredBooks that returns
[] when the resource has no value, otherwise filters by title containing the
trimmed, lower-cased search text. Render filteredBooks with @for/track and an
@empty branch saying "No books match your search." — distinct from the
"No books yet." empty-library message. No effect may copy state; derivation
is computed only. Explain first, then code.
Acceptance checks: typing filters without new requests; a no-match search
shows the search message, not the empty-library message.
```

### Angular2-P4 · Detail view where 404 belongs (build)
```text
Context: Angular 22, GET /api/books/{id} returns one Book or 404.
Task: add selectedId as a signal<number | null> starting at null, an
httpResource that returns undefined (no request) while selectedId is null and
the detail URL otherwise, and a notFound computed from statusCode() === 404.
Template branches in order: nothing selected -> "Choose a book."; loading;
notFound -> "Book not found."; other error; hasValue -> the title.
Explain first why 404 is correct here but wrong for an empty list. Then code.
Acceptance checks: no request fires before selection; a missing id shows
"Book not found.", not the generic error.
```

### Angular2-P5 · Borrow write + reload, and audit (build/review)
```text
Context: Angular 22 BookList with httpResource books and a borrowError signal.
Task: borrow(id) POSTs to /api/books/{id}/borrow with HttpClient; on success
call books.reload(); on error set borrowError to "Borrow failed. Try again."
and show it without clearing the list. httpResource stays read-only.
Then audit the component for: signals read without (), in-place mutation,
effects deriving state, empty list treated as error/404, value() read before
checking error, and writes that forget reload. Explain first, then code.
Acceptance checks: after a successful borrow the list refetches and the book
shows unavailable; a failed borrow keeps the list and shows the message.
```

### Angular2-P6 · On-screen prompt (verbatim)
```text
Build an Angular 22 standalone BookList component for a library. Load books from GET /api/books with httpResource and a default empty array. Add a search signal and a computed filteredBooks list. Show loading, error with Retry, an empty message for a successful empty list, and the books with @for and track. Use OnPush and explain signal, computed, and each template branch first.
```


## Worked example
`GET /api/books/1` → `200` + BookDto JSON · missing id → `404` · empty list → `200 []` (never 404).

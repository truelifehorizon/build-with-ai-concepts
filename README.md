# Angular Components & Templates: Inputs Down, Outputs Up — Build with AI: Concepts (Angular 1)

Playlist: **angular** · Branch: `angular/angular1-angular-components-templates-inputs-down-output`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

Canonical contract: `BookDto` is exactly `id`, `title`, `authorId` (camelCase, as returned by `GET /api/books`). Create/update send `title` + `authorId` only, no `id`. Angular 22 standalone, zoneless, OnPush; readonly `input()`/`output()` signal APIs; `@if`, `@for` with `track book.id`, `@empty`. An empty list is `200 []` success, never 404.

## Copy-paste AI prompts for your own project

### Angular1-P0 · Predict first (the on-screen prompt)
```text
Predict first: a BookCard receives a book and must tell its parent which book was selected. 1) What input type and output type should it declare? 2) Write the Angular 22 standalone OnPush BookCard using input() and output(), showing title and authorId, marking the selected card with @if, and emitting the book id from a Select button. 3) Show the parent @for with track book.id and the handler that stores the selected id in a signal. Explain each binding.
```
Acceptance checks: book is a required BookDto input (id, title, authorId), isSelected a boolean input defaulting false, selected an output emitting a number (the book id); standalone OnPush, input() and output() functions, @if badge, @for with track book.id, handler stores the id with signal set(); no invented fields, no input mutation.

### Angular1-P1 · Explain the contract first (design)
```text
Explain first, no code yet. I am building a library page in Angular 22 with a BooksPage, a BookList parent and a BookCard child. The API returns BookDto objects with exactly id, title and authorId. Tell me exactly what flows down as inputs, what flows up as outputs (with types), who owns the selected state, and why the card must never mutate its input. Wait for my approval before writing the components. Worked example of the format I want: Down: book: BookDto (required), isSelected: boolean. Up: selected: number (the book id). The page owns the selected id.
```
Acceptance checks: inputs/outputs typed exactly as the worked example; no author name, genre or availability field invented; selected state owned by BooksPage; card emits, never mutates.

### Angular1-P2 · Build the standalone OnPush BookCard (build)
```text
Context: Angular 22, standalone zoneless components, library example, BookDto type (id: number, title: string, authorId: number). Task: create BookCard with selector app-book-card, ChangeDetectionStrategy.OnPush, a required readonly book input and an isSelected boolean input using the input function, and a selected output emitting the book id using the output function. Template: title and authorId by interpolation, a Selected badge with @if, and a Select button with aria-pressed bound to isSelected whose click emits the id. Explain each binding first, wait for approval, then code. Acceptance checks: no @Input/@Output decorators, no *ngIf, the input is never mutated, and no field beyond id, title, authorId is shown.
```
Acceptance checks: input()/output() signal APIs with readonly; typed number payload; @if badge; aria-pressed reflects isSelected; no decorators or invented fields.

### Angular1-P3 · Build the parent list and page (build)
```text
Context: Angular 22 standalone BookCard (selector app-book-card, [book] and [isSelected] inputs, (selected) output emitting a number). Task: create BookList receiving books and selectedId as inputs, rendering one card per book with @for tracked by book.id, forwarding selected ids through its own output, and showing No books yet. in the @empty branch; then create BooksPage holding books and selectedId in signals, whose onSelect handler stores the id with set(). Remember imports arrays and OnPush. Explain first why track uses book.id and not $index, then code. Acceptance checks: an empty array shows the empty message (a 200 [] success, not an error), selecting a card badges only that card, and removing the imports entry is the only change needed to break the tag.
```
Acceptance checks: @for track book.id with @empty; immutable set() handler; imports [BookCard] and [BookList]; empty list treated as success, never 404.

### Angular1-P4 · Audit generated component code (review)
```text
Review only, do not change code yet. Check my Angular components for: (1) any child mutating its input instead of emitting an event; (2) @for without track, or tracking by $index where a stable id exists; (3) child selector tags missing from the standalone imports array; (4) old *ngIf/*ngFor syntax instead of @if/@for; (5) OnPush components whose parents mutate arrays or objects in place instead of passing new references; (6) any template field that is not id, title or authorId on BookDto. For each fault, quote the line, explain the user-visible symptom, and propose the smallest fix. Wait for my decision before editing.
```
Acceptance checks: every fault quoted with symptom and smallest fix; invented BookDto fields flagged; no code changed before approval.

### Angular1-P5 · Explain it back (learn)
```text
Explain my BookCard, BookList and BooksPage back to me as if I am a beginner: name every template binding shape you find (interpolation, property, event, child component), trace one Select click from the button to the page handler and back down as isSelected, and trace one new book from the page signal to the rendered card. Flag anything you cannot explain from the code alone.
```
Acceptance checks: all four binding shapes named; click traced up and state traced back down; unexplained lines flagged, not glossed over.

## Worked example
`GET /api/books` returns `200` + a JSON list of BookDto (`id`, `title`, `authorId`); an empty catalogue returns `200 []` and the list renders "No books yet." through `@empty`. Selecting Emma emits id `2` up through BookList to BooksPage, which stores it with `selectedId.set(2)`; the fresh `isSelected` input flows back down and only Emma's card shows the Selected badge.

Practice files: `practice/book.dto.ts`, `practice/book-card.ts`, `practice/book-list.ts`, `practice/books-page.ts` (hand-reviewed, not compiled in CI yet).

# Angular Components & Templates: Inputs Down, Outputs Up — Build with AI: Concepts (Angular 1)

Playlist: **angular** · Branch: `angular/angular1-angular-components-templates-inputs-down-output`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

## Copy-paste AI prompts for your own project

### Angular1-P1 · Explain the contract first (design)
```text
Explain first, no code yet. I am building a library page in Angular 22 with a
BookList parent and a BookCard child. A Book has id, title, author, available.
Tell me exactly what flows down as inputs, what flows up as outputs (with types),
who owns the borrow decision, and why the card must never mutate its input.
Wait for my approval before writing the components.
Worked example of the format I want: "Down: book: Book (required). Up:
borrowed: number (the book id). The parent decides what borrowing means."
```

### Angular1-P2 · Build the standalone OnPush BookCard (build)
```text
Context: Angular 22, standalone components, library example, Book type
(id: number, title: string, author: string, available: boolean).
Task: create BookCard with selector app-book-card, ChangeDetectionStrategy.OnPush,
a required book input using the input function, and a borrowed output emitting
the book id. Template: title and author by interpolation, Available or On loan
with @if/@else, Borrow button disabled when unavailable, click emits the id.
Explain each binding first, wait for approval, then code.
Acceptance checks: no @Input/@Output decorators, no *ngIf, the input is never
mutated, and the button cannot be clicked for an on-loan book.
```

### Angular1-P3 · Build the parent list with @for/@empty (build)
```text
Context: Angular 22 standalone BookCard (selector app-book-card, [book] input,
(borrowed) output emitting a number). Task: create BookList that receives
books as a required input, renders one card per book with @for tracked by
book.id, forwards borrowed ids through its own output, and shows
"No books yet." in the @empty branch. Remember imports: [BookCard] and OnPush.
Explain first why track uses book.id and not $index, then code.
Acceptance checks: an empty array shows the empty message (not an error),
and removing the imports entry is the only change needed to break the tag.
```

### Angular1-P4 · Audit generated component code (review)
```text
Review only — do not change code yet. Check my Angular components for:
(1) any child mutating its input instead of emitting an event;
(2) @for without track, or tracking by $index where a stable id exists;
(3) child selector tags missing from the standalone imports array;
(4) old *ngIf/*ngFor syntax instead of @if/@for;
(5) OnPush components whose parents mutate arrays/objects in place instead of
passing new references. For each fault, quote the line, explain the user-visible
symptom, and propose the smallest fix. Wait for my decision before editing.
```

### Angular1-P5 · Explain it back (learn)
```text
Explain my BookCard and BookList back to me as if I am a beginner: name every
template binding shape you find (interpolation, property, event, child
component), trace one Borrow click from the button to the parent handler, and
trace one new book from the parent input to the rendered card. Flag anything
you cannot explain from the code alone.
```

### Angular1-P6 · On-screen prompt (verbatim)
```text
Build an Angular 22 standalone BookCard component for a library. It receives a required book input with id, title, author, and available, shows the title and author, shows Available or On loan with @if, and emits the book id from a Borrow button that is disabled when unavailable. Use OnPush and the input and output functions, and show the parent template that renders BookCards with @for and track. Explain each binding first.
```


## Worked example
`GET /api/books/1` → `200` + BookDto JSON · missing id → `404` · empty list → `200 []` (never 404).

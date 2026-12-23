# The Repository Pattern Explained: IBookRepository + EF Core — Build with AI: Concepts (Repository 1)

Playlist: **repository** · Branch: `repository/repository1-the-repository-pattern-explained-ibookrep`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

## Copy-paste AI prompts for your own project

### Repository1-P1 · Design the interface (design)
```text
Context: ASP.NET Core library API, EF Core, LibraryDbContext with
DbSet<Book> Books. Book has Id, Title, AuthorId. BooksController
currently uses LibraryDbContext directly for listing all books and
getting one book by id.
Task: design an IBookRepository interface for exactly those needs.
Explain first which methods belong on the interface and which
decisions (404, DTO mapping, status codes) must stay in the
controller, and why. Wait for my approval, then show the interface.
Constraints: no DbContext, DbSet, IQueryable, or EF Core types in
the interface; GetByIdAsync returns Book or null.
Acceptance checks: I can explain every method in one sentence;
nothing in the interface mentions EF Core.
```

### Repository1-P2 · Implement the EF Core repository (build)
```text
Context: IBookRepository interface below, LibraryDbContext with
DbSet<Book> Books. [PASTE INTERFACE]
Task: implement EfBookRepository with EF Core and update
BooksController to depend on IBookRepository, registered scoped in
Program.cs. Explain first where AsNoTracking belongs and why
SaveChangesAsync delegates to the DbContext. Wait for approval,
then code it.
Constraints: controller maps Book to BookDto(Id, Title, AuthorId);
null book returns 404; found book returns 200. No DbContext
reference remains in the controller.
Acceptance checks: GET /api/books/7 returns 200 + BookDto JSON for
an existing book and 404 for a missing id; the controller compiles
with no EF Core using directives.
```

### Repository1-P3 · On-screen prompt (full form)
```text
Design an IBookRepository for a library API that lists all books and
gets one book by id. Show the interface, an EfBookRepository using
LibraryDbContext, and the updated BooksController. The controller
must map Book to BookDto and return 404 when the book is null.
Explain what stays in the controller and why.
```

### Repository1-P4 · Review: is this repository earning its keep? (review)
```text
Here is my repository interface and implementation: [PASTE CODE]
Review it honestly. Explain first: does it remove real pain, or only
forward calls to DbSet unchanged? Check for IQueryable or EF Core
types leaking through the interface, GetAll methods that can load
unbounded rows, and generic IRepository<T> methods my domain does
not need. Then tell me whether a specific repository, a generic
one, or no repository fits this codebase, and what unit-of-work
behaviour DbContext already provides. Do not change code yet.
Acceptance checks: every finding points at a specific line; the
verdict names the condition that would change it.
```

### Repository1-P5 · Exercise: search by title (build + verify)
```text
Context: IBookRepository + EfBookRepository + BooksController from
this video. Task: add SearchByTitleAsync(string term) returning
IReadOnlyList<Book>. Explain first how the Contains filter
translates and whether matching is case-sensitive with my database
collation. Wait for approval, then implement it with AsNoTracking,
ordered by title, and expose it from BooksController.
Acceptance checks: a term with no matches returns 200 with an empty
list, never 404; results are ordered by title; show the generated
SQL or query log proving one statement runs.
```


## Worked example
`GET /api/books/1` → `200` + BookDto JSON · missing id → `404` · empty list → `200 []` (never 404).

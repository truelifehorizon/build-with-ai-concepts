# The Repository Pattern Explained: IBookRepository + EF Core — Build with AI: Concepts (Repository 1)

Playlist: **repository** · Branch: `repository/repository1-the-repository-pattern-explained-ibookrep`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

Canonical contract (both Repository videos): Book(Id, Title, AuthorId); five methods with CancellationToken; UpdateAsync/DeleteAsync return Task of bool, false when missing; no SaveChangesAsync on the interface — the repository owns SaveChanges and the controller never saves.

## Copy-paste AI prompts for your own project

### Repository1-P1 · Design the interface (design)
```text
Context: ASP.NET Core library API, EF Core, LibraryDbContext with
DbSet of Book named Books. Book has Id, Title, AuthorId. BookDto has
Id, Title, AuthorId. BooksController currently uses LibraryDbContext
directly for listing all books, getting one book by id, updating a
book, and deleting a book.
Task: design an IBookRepository interface for exactly those needs.
Explain first which methods belong on the interface and which
decisions (404, DTO mapping, status codes) must stay in the
controller, and why. Wait for my approval, then show the interface.
Constraints: no DbContext, DbSet, IQueryable, or EF Core types in
the interface; no SaveChangesAsync on the interface — the repository
owns saving internally; GetAllAsync returns a read-only list of
Book; GetByIdAsync returns Book or null; AddAsync returns a task;
UpdateAsync and DeleteAsync return a task of bool, false when the
book is missing; every method takes a CancellationToken.
Acceptance checks: I can explain every method in one sentence;
nothing in the interface mentions EF Core.
```

### Repository1-P2 · Implement the EF Core repository (build)
```text
Context: the IBookRepository interface from this video,
LibraryDbContext with DbSet of Book named Books. [PASTE INTERFACE]
Task: implement EfBookRepository with EF Core and update
BooksController to depend on IBookRepository, registered scoped in
Program.cs. Explain first where AsNoTracking belongs, why update and
delete load the tracked entity, and why the repository calls
SaveChangesAsync internally instead of exposing it. Wait for
approval, then code it.
Constraints: reads use AsNoTracking and GetAll is ordered by Title;
update copies Title and AuthorId onto the tracked entity and
returns false when missing; delete removes the tracked entity and
returns false when missing; the CancellationToken is passed to
every EF Core call; the controller maps Book to BookDto(Id, Title,
AuthorId), returns 404 for a null book or a false update/delete,
200 for a found book, 204 for a successful update/delete, and never
calls SaveChangesAsync.
Acceptance checks: GET /api/books/7 returns 200 plus BookDto JSON
for an existing book and 404 for a missing id; PUT and DELETE
return 204 for an existing book and 404 for a missing id; an empty
list returns 200 with an empty array, never 404; no DbContext
reference remains in the controller.
```

### Repository1-P3 · On-screen prompt (exact)
```text
Design an IBookRepository for a library API that lists all books, gets one book by id, and updates and deletes a book. Update and delete must return false when the book is missing. Show the interface, an EfBookRepository using LibraryDbContext, and the updated BooksController. The controller must map Book to BookDto, return 404 when the book is null or false, and never call SaveChangesAsync. Explain what stays in the controller and why.
```

### Repository1-P4 · Review: is this repository earning its keep? (review)
```text
Here is my repository interface and implementation: [PASTE CODE]
Review it honestly. Explain first: does it remove real pain, or only
forward calls to DbSet unchanged? Check for IQueryable or EF Core
types leaking through the interface, a SaveChangesAsync exposed on
the interface or called from the controller, update/delete that
cannot report a missing book, missing CancellationToken passing,
GetAll methods that can load unbounded rows, and generic repository
methods my domain does not need. Then tell me whether a specific
repository, a generic one, or no repository fits this codebase,
and what unit-of-work behaviour DbContext already provides. Do not
change code yet.
Acceptance checks: every finding points at a specific line; the
verdict names the condition that would change it.
```

### Repository1-P5 · Exercise: search by title (build + verify)
```text
Context: IBookRepository, EfBookRepository, and BooksController
from this video. Task: add SearchByTitleAsync with a term and a
CancellationToken, returning a read-only list of Book. Explain
first how the Contains filter translates and whether matching is
case-sensitive with my database collation. Wait for approval, then
implement it with AsNoTracking, ordered by Title, passing the
CancellationToken through, and expose it from BooksController
mapping each Book to BookDto.
Acceptance checks: a term with no matches returns 200 with an empty
list, never 404; results are ordered by Title; show the generated
SQL or query log proving one statement runs.
```

## Worked example
`GET /api/books/1` gives `200` + BookDto JSON · missing id gives `404` · empty list gives `200 []` (never 404) · POST {"title":"Emma","authorId":1} gives `201` · PUT/DELETE existing gives `204`, missing gives `404`.

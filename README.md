# .NET Testing with xUnit and WebApplicationFactory — Build with AI: Concepts

Playlist: **dotnet** · Branch: `dotnet/dotnet6-testing-architecture-in-net-xunit-webapplication`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

Standalone library API (`/api/books`), final Concepts branch. Canonical contract: Book/BookDto(Id, Title, AuthorId); separate CreateBookDto/UpdateBookDto (Title required, maximum 200, AuthorId at least 1, no Id); IBookRepository with CancellationToken everywhere, `Task<bool>` update/delete, repository owns SaveChanges, AsNoTracking reads ordered by Title; controller calls the repository directly, no service layer, one project is fine at this scale. This branch adds: a full fake repository, xUnit unit tests, WebApplicationFactory integration tests with a SQLite test database, and one architecture test. Then revisit any Concepts playlist and build your own small API.

## Copy-paste AI prompts

### P0 · Predict first (on-screen prompt, verbatim)
```text
Predict first: get requests for book 42 and book 99 return which statuses in a unit test and over HTTP, and which level proves an invalid post request returns 400? Then plan tests for your own small API: one unit test with a fake, one integration test, and one architecture rule. Never weaken an assertion to pass.
```

### P1 · Fake repository and unit tests (build)
```text
Context: ASP.NET Core library API at /api/books. BooksController depends only on IBookRepository with five methods, CancellationToken everywhere, Task of bool for update and delete. Explain first, then write a FakeBookRepository implementing the full interface over an in-memory dictionary seeded with book 42, title Dune, AuthorId 7, plus xUnit unit tests named GetById_Found_Returns200 and GetById_Missing_Returns404 in arrange, act, assert form, awaiting every call and never using .Result. No web server, no database, no mocking library. Acceptance checks: both tests pass with dotnet test; the 200 test asserts the BookDto fields Id, Title and AuthorId, not just the status; removing the null check in the controller makes a test fail; no assertion was weakened.
```

### P2 · Integration tests with WebApplicationFactory (build)
```text
Context: ASP.NET Core library API at /api/books, top-level statements in Program.cs, Entity Framework Core LibraryDbContext registered in dependency injection. Explain first, then write xUnit integration tests with WebApplicationFactory of Program and HttpClient proving a get request for book 42 returns 200 with BookDto JSON, book 99 returns 404, and an invalid post request with an empty title returns the automatic 400. Show the public partial class Program line the test project needs, swap the DbContext registration for a test database in ConfigureWebHost, seed book 42, and never touch production data. Use SQLite in-memory with one shared open connection, and explain the shared-connection trap and why not the Entity Framework Core in-memory provider. Acceptance checks: tests pass with no production connection string; breaking a route template makes a test fail; JSON field names are asserted.
```

### P3 · Fakes versus mocks decision (review)
```text
Explain with my library API which test double fits each dependency and why: IBookRepository for data access, and an overdue notifier that emails members. Show one small example each: a fake repository asserting behaviour through the controller, and a mock verifying the notifier was called exactly once. Warn me where mocking would make tests mirror the implementation and break on refactor, and where a stub returning canned answers is enough. Acceptance checks: the repository gets a fake with behaviour assertions; the notifier gets interaction verification; no mock asserts internal call order without a reason.
```

### P4 · Architecture mapping and one architecture test (build)
```text
Context: my library API is one project today: BooksController calls IBookRepository, EfBookRepository uses LibraryDbContext, and DTOs go in and out. Explain first whether I need more projects yet, then map this exact code onto layers without adding a service layer: what would move where if the app grew, which references would point which way, and what stays fine in a single project at small scale. Then add one architecture test with NetArchTest asserting controllers do not depend on LibraryDbContext. Acceptance checks: deliberately referencing the DbContext from the controller makes the architecture test fail red; removing it makes it pass green; no production code was restructured just to satisfy a diagram.
```

### P5 · Quiz me (predict-first)
```text
Quiz me one question at a time and wait for my answer before revealing the correct one. Use a library API at /api/books with a fake IBookRepository and WebApplicationFactory integration tests. Cover: the test pyramid shape and why; predict 200 or 404 for book 42 and book 99 at unit level and over HTTP; which level proves an invalid post request returns 400, and why a unit test cannot; fake versus stub versus mock; the SQLite shared-connection trap; anonymous 200 versus an authorized API rejecting anonymous calls; and one architecture rule a test can enforce. Score me at the end and re-ask anything I missed.
```

## Worked example
Unit level (fake repository, seeded book 42 Dune, AuthorId 7): GetById 42 gives `200` with the BookDto, GetById 99 gives `404`, empty list gives `200 []`. Integration level (real pipeline, seeded test database): GET /api/books/42 gives `200` JSON, GET /api/books/99 gives `404`, and an invalid POST with an empty title gives the automatic `400` — pipeline behaviour only an integration test can prove. Anonymous GET gives `200` in this app because no authorize attribute is applied; a secured app would give `401` and the test would send a token. Referencing LibraryDbContext from BooksController makes the architecture test fail red; calling IBookRepository instead makes it pass green.

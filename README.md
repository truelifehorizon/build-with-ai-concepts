# Testing & Architecture in .NET: xUnit, WebApplicationFactory, Clean Layers (Concepts: .NET 6)

Playlist: **dotnet** · Branch: `dotnet/dotnet6-testing-architecture-in-net-xunit-webapplication`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

## Copy-paste AI prompts

### DotNet6-P1 · Design the layers first (no code)
```text
Explain first, no code yet. Design clean layering for an ASP.NET Core
library API (GET /api/books, GET /api/books/{id}). Projects: Domain,
Application, Infrastructure, Api, plus unit and integration test projects.
Specify: what lives in each project; every project reference and its
direction; where IBookRepository is defined and where EfBookRepository
implements it; where BookDto lives; and how Program.cs registers services.
Constraints: Domain references nothing and has no EF Core dependency;
Application references Domain only; only Api references Infrastructure,
for dependency-injection registration; controllers never use DbContext
and return DTOs, never entities. Wait for my approval before code.
```
Acceptance checks: reference arrows point inward only; no cycles; IBookRepository is in Application, its EF implementation in Infrastructure; I can state each rule in one sentence.

### DotNet6-P2 · Unit tests with a fake repository
```text
Context: BooksController depends only on IBookRepository:
[PASTE INTERFACE]. GetOne(id) returns 200 with BookDto when found and
404 when the repository returns null. xUnit test project.
Task: write a FakeBookRepository (in-memory dictionary, working
implementation, not a mock) and xUnit tests named
GetOne_Existing_Returns200WithDto and GetOne_Missing_Returns404, in
arrange/act/assert. Seed book 42 (title "Dune") for the 200 case.
Explain each assertion in plain language. Constraints: no web server,
no database, no mocking library. Do not weaken any assertion.
```
Acceptance checks: both tests pass with `dotnet test`; the 404 test asserts NotFoundResult; the 200 test asserts the DTO fields, not just the status; removing the null check in the controller makes a test fail.

### DotNet6-P3 · Integration tests with WebApplicationFactory
```text
Context: ASP.NET Core library API, Program.cs uses top-level statements,
EF Core LibraryDbContext registered in DI. [PASTE Program.cs]
Task: write xUnit integration tests using
WebApplicationFactory<Program> and HttpClient proving
GET /api/books/42 returns 200 with BookDto JSON and GET /api/books/99
returns 404. Replace the DbContext registration with a test database
(SQLite in-memory or Testcontainers — explain your choice and why not
the EF Core in-memory provider), seed book 42, and ensure tests never
touch production data or connection strings. Show any change needed so
Program is visible to the test project. Explain what these tests prove
that unit tests cannot.
```
Acceptance checks: tests run green locally and in CI with no production connection string; seeding is isolated per test run; JSON field names are asserted; breaking a route template makes a test fail.

### DotNet6-P4 · Fakes vs mocks decision
```text
Explain with my library API: IBookRepository for data access, and an
IOverdueNotifier that emails members. For each dependency, tell me
whether a fake, a stub, or a mock fits best in xUnit tests, and why.
Show one small example each: a fake repository asserting behaviour,
and a mock (Moq or NSubstitute — pick one) verifying the notifier was
called exactly once. Warn me where mocking would make tests mirror the
implementation and break on refactor.
```
Acceptance checks: repository gets a fake with behaviour assertions; notifier gets interaction verification; examples compile as fragments with usings stated; no mock asserts internal call order without a reason.

### DotNet6-P5 · Architecture test + CI gate
```text
Context: solution with Library.Domain, Library.Application,
Library.Infrastructure, Library.Api and an xUnit test project.
Task: add architecture tests (NetArchTest or equivalent) asserting:
1) Domain has no dependency on Microsoft.EntityFrameworkCore or on
Infrastructure/Api; 2) Application does not depend on Infrastructure;
3) controllers do not depend on LibraryDbContext. Then show the CI step
that runs dotnet test on every push so a broken rule fails the build.
Explain each rule in one sentence. Do not change production code.
```
Acceptance checks: deliberately adding an EF Core reference to Domain makes a test fail; CI runs the full suite (unit + integration + architecture) on push; rules match the project references from P1.

### DotNet6-P6 · Quiz me
```text
Quiz me one question at a time on .NET testing and architecture, using
a library API, and wait for my answer. Cover: test pyramid shape and
why; predict 200/404 for GET /api/books/42 and /api/books/99 at unit
and integration level; fake vs stub vs mock; what WebApplicationFactory
proves that a unit test cannot; which project may reference
Infrastructure and why; and what an architecture test guards. Score me
and re-ask anything I missed.
```
Acceptance checks: one question at a time; predictions before answers; final score with re-asks.


## Worked example
`GET /api/books/1` → `200` + BookDto JSON · missing id → `404` · empty list → `200 []` (never 404).

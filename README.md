# Dependency Injection Deep Dive in .NET: Transient, Scoped, Singleton — Build with AI: Concepts (.NET 3)

Playlist: **dotnet** · Branch: `dotnet/dotnet3-dependency-injection-deep-dive-in-net-transient`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

## Copy-paste AI prompts for your own project

### DotNet3-P1 · Register services with lifetimes (build)
```text
Context: ASP.NET Core library API. IBookRepository.GetByIdAsync(int)
returns Task<Book?>; Book has Id, Title, AuthorId;
BookDto(int Id, string Title, int AuthorId); EfBookRepository takes
LibraryDbContext; connection string named "Library" in configuration.
Task: explain first which lifetime each service should get and why,
based on what state it holds and whether it is thread-safe. Wait for
my approval, then write the Program.cs registrations: AddDbContext
(scoped by default), AddScoped<IBookRepository, EfBookRepository>(),
AddSingleton<BookCatalogCache>() (ConcurrentDictionary-backed), and
AddTransient<BookSlugGenerator>() (stateless). Then show
BooksController(IBookRepository books) with GetById returning 404 for
a null book and Ok(BookDto) 200 for a found book.
Constraints: no new for dependencies outside Program.cs; no
IServiceProvider in controllers.
Acceptance checks: GET /api/books/7 returns 200 + BookDto JSON, a
missing id returns 404; a fake IBookRepository can be passed to the
controller constructor in a test with no container or database.
Worked example from the video:
builder.Services.AddScoped<IBookRepository, EfBookRepository>();
builder.Services.AddSingleton<BookCatalogCache>();
builder.Services.AddTransient<BookSlugGenerator>();
```

### DotNet3-P2 · Lifetime audit (review)
```text
Here are my registrations from Program.cs: [PASTE CODE]
Audit every lifetime. Explain first, for each service: what state
does it hold, is it thread-safe, who shares this instance, and when
is it disposed? Then flag mismatches in a table: service, current
lifetime, recommended lifetime, reason. Pay special attention to
DbContext or repository types registered singleton, singletons
holding per-request state, expensive transients resolved repeatedly,
and disposable transients resolved inside a long-lived scope.
Do not change code yet.
Acceptance checks: every recommendation names the state/threading
fact that forces it; anything wrapping a DbContext ends up scoped,
or you explain exactly why not.
Worked example: EfBookRepository is scoped because it wraps the
scoped, non-thread-safe LibraryDbContext; BookSlugGenerator is
transient because it is lightweight and stateless; BookCatalogCache
is singleton only because its ConcurrentDictionary is thread-safe.
```

### DotNet3-P3 · Captive-dependency hunt and fix (review + fix)
```text
Here are my registrations and the constructors that consume them:
[PASTE Program.cs REGISTRATIONS + CONSTRUCTORS]
Hunt for captive dependencies: any longer-lived service capturing a
shorter-lived one — singleton capturing scoped, singleton capturing
transient, scoped capturing a transient that wraps scoped state.
Explain first what breaks in each case (stale tracked data,
thread-safety failures, disposed-object errors) and whether scope
validation in Development would catch it. Then propose the smallest
fix per finding: change the consumer's lifetime, or inject
IServiceScopeFactory and create one scope per operation for genuine
background work. Wait for my approval before changing code.
Acceptance checks: no singleton's dependency graph reaches a scoped
service; the app starts in Development with scope validation on;
each fix is verified by two requests returning fresh data.
Worked example from the video: AddSingleton<BookReportService>()
injecting scoped IBookRepository is captive; fix with
AddScoped<BookReportService>(), or a LoanReminderWorker that injects
IServiceScopeFactory, calls CreateScope() per job, resolves
IBookRepository inside the scope, and disposes the scope at job end.
```

### DotNet3-P4 · Remove the service locator (refactor)
```text
Here is a controller that injects IServiceProvider and calls
GetRequiredService inside its actions: [PASTE CODE]
Explain first which real dependencies the constructor is hiding,
when a missing registration would surface, and why tests currently
need to fake the whole container. Wait for my approval, then refactor
to constructor injection: declare each dependency as a constructor
parameter (primary constructor is fine) and delete every
GetRequiredService/GetService call from the controller. If a
dependency genuinely needs runtime choice, propose a factory
registration in Program.cs instead of resolving in the action.
Constraints: behaviour unchanged — null book still returns 404,
found book still maps to BookDto and returns 200.
Acceptance checks: no IServiceProvider remains in any controller;
the controller can be unit-tested by passing a fake IBookRepository
directly; GET /api/books/7 returns 200 and a missing id 404.
```

### DotNet3-P5 · Keyed services vs factory (build)
```text
Context: ASP.NET Core library API (.NET 8 or later) with
IBookExporter implemented by CsvBookExporter and JsonBookExporter.
Task: explain first when a keyed service fits (choice fixed where
the dependency is injected) versus a factory (choice depends on
runtime data such as a format value from the request). Wait for my
approval, then register both exporters with AddKeyedScoped under the
keys "csv" and "json", show an ExportService that always exports CSV
via [FromKeyedServices("csv")] IBookExporter, and register
Func<string, IBookExporter> as a scoped factory using
GetRequiredKeyedService for the runtime-choice case.
Constraints: unknown keys must fail loudly, not silently fall back.
Acceptance checks: the CSV service exports CSV; the factory returns
the JSON exporter for "json" and throws for an unregistered key;
both exporters remain scoped, so neither can capture request state
beyond one request.
On-screen prompt from the video (full form):
Audit dependency injection in my library API. List every
registration in Program.cs with its lifetime, flag any singleton
capturing a scoped service, and replace any IServiceProvider lookups
inside controllers with constructor injection. Explain each change
first, then verify GET /api/books/7 re

## Worked example
`GET /api/books/1` → `200` + BookDto JSON · missing id → `404` · empty list → `200 []` (never 404).

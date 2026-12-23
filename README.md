# Dependency Injection in Practice: Lifetimes + the Captive Dependency Trap — Build with AI: Concepts (SOLID 3)

Playlist: **solid-di** · Branch: `solid-di/solid3-dependency-injection-in-practice-lifetimes-the-c`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

## Copy-paste AI prompts for your own project

### SOLID3-P1 · Wire .NET dependency injection (build)
```text
Context: ASP.NET Core library API. BooksController currently news up
EfBookRepository and LibraryDbContext with a hard-coded connection
string. IBookRepository.GetByIdAsync(int) returns Task<Book?>; Book
has Id, Title, AuthorId; BookDto(int Id, string Title, int AuthorId).
Task: explain first what belongs in Program.cs (the composition
root) versus the controller, and which lifetime the repository and
LibraryDbContext should get and why. Wait for my approval, then wire
constructor injection: AddDbContext reading the "Library" connection
string from configuration, AddScoped<IBookRepository,
EfBookRepository>(), and BooksController(IBookRepository books).
Constraints: no new for dependencies in the controller; null book
returns 404; found book is mapped to BookDto and returns 200.
Acceptance checks: GET /api/books/7 returns 200 + BookDto JSON for
an existing book and 404 for a missing id; a fake IBookRepository
can be passed to the controller constructor in a test with no
database; no connection string remains in controller code.
Worked example from the video:
builder.Services.AddDbContext<LibraryDbContext>(o =>
    o.UseSqlServer(builder.Configuration.GetConnectionString("Library")));
builder.Services.AddScoped<IBookRepository, EfBookRepository>();
```

### SOLID3-P2 · Lifetime audit (review)
```text
Here are my service registrations from Program.cs: [PASTE CODE]
Audit every lifetime. Explain first, for each service: what state
does it hold, is it thread-safe, and who shares this instance?
Then flag any registration whose lifetime does not match that
analysis — especially DbContext or repository types registered as
singleton, stateless services needlessly scoped, and transient
services that hold expensive state. Do not change code yet; give
me a table: service, current lifetime, recommended lifetime, reason.
Acceptance checks: every recommendation names the state/threading
fact that forces it; LibraryDbContext and anything wrapping it end
up scoped, or you explain exactly why not.
Worked example: IBookRepository -> EfBookRepository is scoped
because it wraps the scoped, non-thread-safe LibraryDbContext;
a stateless configuration reader can be singleton.
```

### SOLID3-P3 · Captive-dependency hunt (review + fix)
```text
Here are my registrations and the constructors that consume them:
[PASTE Program.cs REGISTRATIONS + CONSTRUCTORS]
Hunt for captive dependencies: any longer-lived service capturing a
shorter-lived one (singleton capturing scoped or transient, scoped
capturing transient that wraps scoped state). Explain first what
breaks in each case — stale tracked data, thread-safety failures,
disposed-object errors — and whether scope validation would catch
it. Then propose the smallest fix per finding: change the
consumer's lifetime, or inject IServiceScopeFactory and create a
scope per operation for genuine background work. Wait for approval
before changing code.
Acceptance checks: no singleton constructor (directly or through
its dependency graph) reaches a scoped service; the app starts in
Development with scope validation on; each fix is verified by a
request that returns fresh data.
Worked example from the video: AddSingleton<BookReportService>()
injecting scoped IBookRepository is captive; fix with
AddScoped<BookReportService>(), or IServiceScopeFactory +
CreateScope() + GetRequiredService<IBookRepository>() per call.
```

### SOLID3-P4 · Angular service dependency injection (build)
```text
Context: Angular standalone app talking to a library API at
/api/books. BookDto is { id: number; title: string; authorId: number }.
Task: explain first where BookService should be provided
(providedIn: 'root' versus component providers) and what lifetime
each choice gives, then create BookService with
@Injectable({ providedIn: 'root' }) injecting HttpClient, a
getBooks() returning Observable<BookDto[]>, and a standalone
BooksComponent that injects BookService with inject() and renders
titles with the async pipe. Show the constructor-injection
equivalent as a comment, and the provideHttpClient() registration
in app.config.ts.
Constraints: no new BookService() anywhere; the component declares
its need and lets Angular supply it.
Acceptance checks: the list renders from GET /api/books; removing
provideHttpClient() produces the expected missing-provider error,
proving HttpClient itself is injected; adding
providers: [BookService] to the component gives that component
subtree its own instance, and you can explain when that is wanted.
```

### SOLID3-P5 · Review AI-generated DI code (review)
```text
Here is dependency-injection code an AI generated for my library
API: [PASTE CODE]
Review it against this checklist, explaining each finding before
suggesting any change: (1) service locator — GetService called
outside the composition root instead of constructor injection;
(2) dependencies created with new inside a class; (3) everything
registered singleton without a stateless/thread-safe justification;
(4) LibraryDbContext or a scoped repository injected into a
singleton (captive dependency); (5) constructors with so many
parameters the class probably breaks single responsibility.
Then rank the fixes by risk and wait for my approval.
Acceptance checks: every finding points at a specific line; the
verdict states which lifetimes you would change and the state or
threading fact that forces each change; verified afterwards by
running the app and hitting GET /api/books/7 (200 + BookDto) and a
missing id (404), with an empty list returning 200 [], never 404.
On-screen prompt from the video (full form):
Wire dependency injection for a library API. Register
IBookRepository with EfBookRepository in Program.cs, inject it into
BooksController by constructor, and choose a lifetime for the
repository and LibraryDbContext. Explain the captive dependency
risk if a singleton captured them, and how you would verif

## Worked example
`GET /api/books/1` → `200` + BookDto JSON · missing id → `404` · empty list → `200 []` (never 404).

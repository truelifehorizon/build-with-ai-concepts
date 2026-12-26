# Dependency Injection in Practice: Lifetimes + the Captive Dependency Trap — Build with AI: Concepts (SOLID 3)

Playlist: **solid-di** · Branch: `solid-di/solid3-dependency-injection-in-practice-lifetimes-the-c`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

Canonical contract: Book/BookDto(Id, Title, AuthorId); IBookRepository has five methods, each taking `CancellationToken ct = default`; Update/Delete return `Task<bool>` (false = missing); no `SaveChangesAsync` on the interface — the repository owns saving internally. Controller and scope-factory code pass the CancellationToken through.

Error timing: a missing registration throws on the first request that activates the controller (not automatically at startup; ValidateOnBuild can surface it at container build). A captive dependency is caught by scope validation (on by default in Development) when the singleton is first resolved; without validation it may only fail later.

## Copy-paste AI prompts for your own project

### SOLID3-P1 · Wire .NET dependency injection (on-screen prompt, verbatim)
```text
Wire dependency injection for a library API in .NET. In Program.cs, register LibraryDbContext with AddDbContext reading the Library connection string from configuration, and register IBookRepository with EfBookRepository as scoped. Inject IBookRepository into BooksController by constructor; GetById(int id, CancellationToken ct) must pass ct to GetByIdAsync, return 404 when the book is null, and map a found Book to BookDto and return 200. Explain why the repository and LibraryDbContext are scoped, what captive dependency a singleton BookReportService would create, and how to verify a found book returns 200 and a missing book returns 404.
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
Worked example: IBookRepository to EfBookRepository is scoped
because it wraps the scoped, non-thread-safe LibraryDbContext;
a stateless configuration reader can be singleton.
```

### SOLID3-P3 · Captive-dependency hunt (review + fix)
```text
Here are my registrations and the constructors that consume them:
[PASTE Program.cs REGISTRATIONS + CONSTRUCTORS]
Hunt for captive dependencies: any longer-lived service capturing a
shorter-lived one (singleton capturing scoped, or scoped capturing
transient that wraps scoped state). Explain first what breaks in
each case — stale tracked data, thread-safety failures,
disposed-object errors — and when it surfaces: scope validation is
on by default in Development and throws "Cannot consume scoped
service ... from singleton ..." when the singleton is first
resolved; without validation it may only fail later. Do not claim
it always fails at startup. Then propose the smallest fix per
finding: change the consumer's lifetime, or inject
IServiceScopeFactory and create a scope per operation, passing the
CancellationToken through. Wait for approval before changing code.
Acceptance checks: no singleton constructor (directly or through
its dependency graph) reaches a scoped service; each fix is
verified by a request that returns fresh data.
Worked example from the video: AddSingleton for BookReportService
injecting scoped IBookRepository is captive; fix with AddScoped,
or IServiceScopeFactory + CreateScope +
GetRequiredService for IBookRepository per call.
```

### SOLID3-P4 · Angular service dependency injection (build)
```text
Context: Angular standalone app talking to a library API at
/api/books. BookDto is id/title/authorId (number/string/number).
Task: explain first where BookService should be provided
(providedIn: 'root' versus component providers) and what lifetime
each choice gives, then create BookService with
@Injectable({ providedIn: 'root' }) injecting HttpClient, a
getBooks() returning Observable of BookDto arrays, and a standalone
BooksComponent that injects BookService with inject() and renders
titles with the async pipe. Show all imports, the
constructor-injection equivalent as a comment, and the
provideHttpClient() registration in app.config.ts.
Constraints: no new BookService() anywhere; the component declares
its need and lets Angular supply it.
Acceptance checks: the list renders from GET /api/books and an
empty list renders nothing (the API returns 200 with an empty
list, never 404); removing provideHttpClient() produces the
expected missing-provider error; adding providers: [BookService]
to the component gives that component instance and its children
their own instance, and you can explain when that is wanted.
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
Also check every controller/service method passes its
CancellationToken to the repository call. Then rank the fixes by
risk and wait for my approval.
Acceptance checks: every finding points at a specific line; the
verdict states which lifetimes you would change and the state or
threading fact that forces each change; verified afterwards by
running the app and hitting GET /api/books/7 (200 + BookDto) and a
missing id (404), with an empty list returning 200 [], never 404.
```

## Worked example
`GET /api/books/7` gives `200` + BookDto JSON for a found book; a missing id gives `404`; an empty list gives `200 []` (never 404). Practice snippets in `practice/` are hand-reviewed, not compiled in CI yet.

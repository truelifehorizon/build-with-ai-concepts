# DI Deep Dive: Descriptors, Disposal, Keyed Services — Build with AI: Concepts

Playlist: **dotnet** · Branch: `dotnet/dotnet3-dependency-injection-deep-dive-in-net-transient`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

Standalone library API (`/api/books`). Canonical contract: Book/BookDto carry Id, Title, AuthorId; separate CreateBookDto/UpdateBookDto (Title required, maximum 200 characters; AuthorId at least 1; no Id); IBookRepository with CancellationToken everywhere, `Task<bool>` update/delete (false means missing), repository owns SaveChanges, AsNoTracking reads ordered by Title. Empty list is `200 []`, never 404. Advanced dependency injection mechanics only: lifetimes and captive-dependency basics are taught in SOLID3 and referenced, not retaught. Service descriptors, last-registration-wins versus IEnumerable, disposal ownership and disposable-transient pile-up, a transient captured by a singleton, ValidateScopes/ValidateOnBuild timing (build versus first activation), IServiceProvider legitimate edges versus the service locator anti-pattern, and keyed services versus factories. Next: Next, DotNet4: error handling and logging, one problem details shape and searchable structured logs.

## Copy-paste AI prompts for your own project

### DotNet3-P0 · On-screen prompt (predict first, verbatim)

```text
Audit my Program.cs registrations. For each, name service type, implementation, and lifetime. Flag disposable transients resolved in a loop and any singleton capturing a transient. Say whether keyed services or a factory fits my CSV and JSON exporters. Explain first, then verify GET /api/books/7 returns 200 and a missing book returns 404.
```

### DotNet3-P1 · List every descriptor (review)

```text
Context: ASP.NET Core library API at /api/books. Canonical contract: Book and BookDto carry Id, Title, AuthorId; CreateBookDto and UpdateBookDto carry Title (required, maximum 200 characters) and AuthorId (at least 1), with no Id; IBookRepository has five methods, every one taking a CancellationToken, UpdateAsync and DeleteAsync return Task of bool (false means missing), the repository owns SaveChanges, and reads use AsNoTracking ordered by Title. Task: list every registration in my Program.cs as a service descriptor: service type, implementation type or factory, and lifetime. Explain first, then flag any service registered more than once and say which one a single resolution receives and which ones IEnumerable receives. Do not change code yet. Acceptance checks: every descriptor is named; duplicate registrations are called out explicitly; no lifetime is changed without my approval.
```

### DotNet3-P2 · Audit disposal ownership (review)

```text
Here are my Program.cs registrations and the constructors that consume them: [PASTE CODE]. Audit disposal ownership. Explain first, for each disposable service: who created it, who tracks it, and who disposes it. Flag disposable transients resolved repeatedly inside one long-lived scope, anything resolved from the root provider, and any singleton capturing a transient so the transient quietly lives for the whole application. Then propose the smallest fix per finding and wait for my approval. Acceptance checks: no disposable transient piles up inside one scope; no singleton's dependency graph holds a transient that holds per-request state; GET /api/books/7 still returns 200 and a missing book returns 404.
```

### DotNet3-P3 · Scope validation timing (build)

```text
Turn on scope validation in my ASP.NET Core library API and explain the timing. Show where ValidateScopes and ValidateOnBuild are set, which environment enables them by default with WebApplication.CreateBuilder, and predict three cases before running anything: a missing registration with validation off, the same missing registration with ValidateOnBuild on, and resolving a scoped IBookRepository from the root provider with ValidateScopes on. For each case say whether the app fails at build, at first activation, or not at all, and quote the exception message I should expect. Change nothing else. Acceptance checks: the app starts in Development with validation on; a deliberate missing registration fails at build, not on the first request.
```

### DotNet3-P4 · Remove the service locator (refactor)

```text
Here is a controller that injects IServiceProvider and calls GetRequiredService inside its actions: [PASTE CODE]. Explain first which real dependencies the constructor is hiding, when a missing registration would surface, and why tests must fake the whole container. Wait for my approval, then refactor to constructor injection, keeping the get action calling books.GetByIdAsync(id, ct), returning 404 for a null book and 200 with BookDto (Id, Title, AuthorId) for a found book. Keep IServiceProvider only at legitimate edges: the composition root in Program.cs, factory registrations, and creating a scope per background job with IServiceScopeFactory. Acceptance checks: no IServiceProvider remains in any controller; a fake IBookRepository can be passed straight into the constructor in a test.
```

### DotNet3-P5 · Keyed services vs factory (build)

```text
Context: ASP.NET Core library API (.NET 8 or later) with IBookExporter implemented by CsvBookExporter and JsonBookExporter. Task: explain first when a keyed service fits (the choice is fixed where the dependency is injected) versus a factory (the choice depends on runtime data, such as a format value from the request). Wait for my approval, then register both exporters with AddKeyedScoped under the keys csv and json, show a service that always exports CSV via the FromKeyedServices attribute, and register a scoped Func of string to IBookExporter factory using GetRequiredKeyedService for the runtime-choice case. Unknown keys must fail loudly, never silently fall back. Acceptance checks: the fixed service exports CSV; the factory returns the JSON exporter for json and throws for an unregistered key; both exporters stay scoped.
```

## Worked example
`GET /api/books/7` gives `200` plus BookDto JSON (id, title, authorId) · missing id gives `404` · empty list gives `200 []` (never 404). Registering a second IBookRepository after EfBookRepository silently replaces it for a single resolution (last wins), while `IEnumerable<IBookRepository>` receives both in registration order. Resolving the scoped repository from the root provider with ValidateScopes on throws InvalidOperationException: Cannot resolve scoped service 'IBookRepository' from root provider. The fixed CSV service exports CSV; the factory returns the JSON exporter for "json" and throws for an unknown key.

# Error Handling and Logging in .NET: Problem Details, ILogger — Build with AI: Concepts

Playlist: **dotnet** · Branch: `dotnet/dotnet4-error-handling-logging-in-net`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

Standalone library API (`/api/books`). Canonical contract: Book/BookDto carry Id, Title, AuthorId; separate CreateBookDto/UpdateBookDto (Title required, maximum 200 characters; AuthorId at least 1; no Id); IBookRepository with CancellationToken everywhere, `Task<bool>` update/delete (false means missing), repository owns SaveChanges, AsNoTracking reads ordered by Title. Empty list is `200 []`, never 404. Expected failures (400 invalid input, 404 missing book) return deliberately and stay calm in the logs; unexpected failures bubble to one IExceptionHandler that logs the full exception once and answers with a generic 500. Problem details (RFC 9457, application/problem+json) with CustomizeProblemDetails stamping instance and traceId, pipeline order, structured ILogger templates searchable by BookId and traceId, correlation middleware keeping client header, TraceIdentifier and Activity distinct, log levels by who must act, the never-log-secrets-or-personal-data hard rule, and honest health checks. Next: Next, DotNet5: validation and the options pattern, failing fast on bad input and bad configuration.

## Copy-paste AI prompts for your own project

### DotNet4-P0 · On-screen prompt (predict first, verbatim)

```text
In my library API, GET /api/books/999 returns 500 with a stack trace, and the log says Book 999 failed as plain text. Should a missing book be 404 or 500, and why? Rewrite the response as problem details JSON with a traceId, and rewrite the log line with ILogger and a BookId property. Explain step by step.
```

### DotNet4-P1 · Design error handling before coding (design)

```text
Context: ASP.NET Core library API at /api/books. Canonical contract: Book and BookDto carry Id, Title, AuthorId; CreateBookDto and UpdateBookDto carry Title (required, maximum 200 characters) and AuthorId (at least 1), with no Id; IBookRepository has five methods, every one taking a CancellationToken, UpdateAsync and DeleteAsync return Task of bool (false means missing), the repository owns SaveChanges, and reads use AsNoTracking ordered by Title. Task: explain first, no code yet. Split failures into expected (400 invalid input, 404 missing book) and unexpected (bug, database down, timeout). For each one say who returns it, the exact problem details shape (RFC 9457, application/problem+json: type, title, status, detail, instance, plus a traceId extension), and the log level. State what the client must never see. Wait for my approval before any code. Acceptance checks: expected cases return deliberately with no exception and no Error log; unexpected cases bubble to one handler, log Error once with the full exception, and return a generic 500.
```

### DotNet4-P2 · Implement the handler and pipeline (build)

```text
Implement error handling in my ASP.NET Core library API at /api/books. In Program.cs register AddProblemDetails with CustomizeProblemDetails stamping a traceId extension from HttpContext.TraceIdentifier and the instance from the request path, register a GlobalExceptionHandler implementing IExceptionHandler that logs the full exception once at Error and writes a generic 500 problem details response through IProblemDetailsService, then order the pipeline: correlation middleware first, UseExceptionHandler early, UseStatusCodePages, and MapControllers last. In BooksController, GetByIdAsync(int id, CancellationToken ct) returns Problem with status 404, title Book not found, and a detail naming the id when the repository returns null; never throw for a missing book. Rely on ApiController for automatic 400 validation problem details. No try catch in every action. Show the full Program.cs, the handler, and the get action, and the exact JSON each of 404, 400 and a forced 500 produces; code and JSON must match. Acceptance checks: no stack trace, SQL or file path in any response body; the developer exception page appears only in Development.
```

### DotNet4-P3 · Convert logs to structured logging (refactor)

```text
Review these ILogger calls from my library API and convert them to structured logging: [PASTE CODE]. Rules: message templates with named PascalCase properties such as BookId and CorrelationId, values passed as arguments, never string interpolation; keep templates constant; choose each level by who must act (Trace and Debug for local diagnosis, Information for milestones, Warning for handled but odd, Error for a failed request, Critical when the app itself is in trouble); expected 404 responses are Information at most, never Error. Flag and remove anything logging a password, token, Authorization header, connection string, full request body, email or home address, replacing it with identifiers and outcomes. Show before and after for each line and explain what I can now search that I could not before. Acceptance checks: no interpolated log messages remain; BookId equals 999 is a searchable property; no secret or personal data is logged.
```

### DotNet4-P4 · Add correlation middleware (build)

```text
Add correlation to my ASP.NET Core library API. Write middleware that reads an incoming X-Correlation-Id header only if it is short and made of safe characters, otherwise generates a new identifier; stores it in HttpContext.Items and in a logging scope with BeginScope so every log line in the request carries it; echoes it in a response header; and keeps it distinct from HttpContext.TraceIdentifier and from the current Activity trace identifier, explaining when each one is the right search key. Place the middleware first in the pipeline so the exception handler logs inside the scope. Never trust a huge or hostile header value, and never log the Authorization header or any token while doing this. Acceptance checks: one search by the correlation identifier returns every log line for a request in order; a hostile oversized header is replaced, not stored; the 404 and 500 problem details bodies still carry a traceId.
```

### DotNet4-P5 · Quiz: expected, unexpected, or never log? (review)

```text
Quiz me on .NET error handling and logging, one question at a time, and wait for my answer before revealing the correct one. Use a library API at /api/books. Cover: predict 400, 404 or 500 for invalid input, a missing book and a database outage; name the five problem details fields plus one extension; where AddProblemDetails, CustomizeProblemDetails, the IExceptionHandler registration, UseExceptionHandler and UseStatusCodePages go in Program.cs and in what order; rewrite an interpolated log line with a BookId template property; pick the level for a milestone, a handled retry and an unhandled exception; the difference between a client correlation header, TraceIdentifier and Activity; three things never to log; and what a health endpoint returns when it has a real dependency check that fails versus when it has no checks at all. Score me at the end and re-ask anything I missed. Acceptance checks: questions arrive one at a time with predictions before answers; the health-check answers are 503 with a failing dependency check and 200 with no checks registered.
```

## Worked example
`GET /api/books/999` gives `404` application/problem+json: type about:blank, title "Book not found", status 404, detail "No book with id 999.", instance "/api/books/999", plus a traceId extension · invalid POST (empty Title, AuthorId 0) gives automatic `400` with an errors object naming Title and AuthorId, action never runs · a forced exception gives generic `500` problem details with traceId and no stack trace, and exactly one Error log with the full exception · searching BookId = 999 or the quoted traceId finds the request · empty list gives `200 []` (never 404) · /health gives `200` with no dependency check, `503` when a real dependency check fails.

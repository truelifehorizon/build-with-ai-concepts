# Error Handling & Logging in .NET — ProblemDetails, ILogger, Correlation IDs (Concepts: DotNet4)

Playlist: **dotnet** · Branch: `dotnet/dotnet4-error-handling-logging-in-net`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

## Copy-paste AI prompts

### DotNet4-P1 · Design error handling before coding
```text
Explain first, no code yet. Design error handling for an ASP.NET Core
library API with GET /api/books and GET /api/books/{id}. Split failures
into expected (400 invalid input, 404 book not found, 409 already
borrowed) and unexpected (bug, database down, timeout). For each: who
returns it, the exact ProblemDetails shape (RFC 9457, application/
problem+json: type, title, status, detail, instance, traceId extension),
and the log level. State what the client must never see. Wait for my
approval before any code.
```
Acceptance checks: expected cases return deliberately with no exception and no Error log; unexpected cases bubble to one handler, log Error once with the full exception, and return a generic 500; every error body has the same ProblemDetails fields plus traceId; no stack trace, SQL or connection string reaches the client.

### DotNet4-P2 · Implement the middleware wiring
```text
Implement error handling in my ASP.NET Core library API (GET /api/books).
In Program.cs: AddProblemDetails with CustomizeProblemDetails adding a
traceId extension from HttpContext.TraceIdentifier, UseExceptionHandler
early in the pipeline, and UseStatusCodePages. In BooksController, return
Problem(statusCode: 404, title: "Book not found", detail: ...) when the
book is null — do not throw. Rely on [ApiController] for automatic 400
ValidationProblemDetails. Show me the full Program.cs and the GET action,
then tell me how to test 404, 400 and a forced 500. No try/catch in
every action.
```
Acceptance checks: UseExceptionHandler sits before MapControllers; the 404 body matches the ProblemDetails example with traceId; invalid input returns 400 with an errors object; a forced exception returns a generic 500 with no stack trace in the body; the developer exception page appears only in Development.

### DotNet4-P3 · Convert my logs to structured logging
```text
Review these ILogger calls from my library API and convert them to
structured logging. Rules: message templates with named PascalCase
properties ({BookId}, {CorrelationId}), values passed as arguments,
never string interpolation; keep templates constant; choose the level by
who must act (Trace/Debug local only, Information milestones, Warning
handled-but-odd, Error request failed, Critical app in trouble); flag
and remove anything logging a password, token, Authorization header,
connection string, full request body, email or home address — replace
with identifiers and outcomes. Show before/after for each line and
explain what I can now search that I could not before.
```
Acceptance checks: no interpolated log messages remain; every property is named and searchable (for example BookId == 999); expected 404s are not logged at Error; no secret or PII is logged, and redactions happen before logging; production level guidance is Information and above.

### DotNet4-P4 · Debug with a traceId
```text
Help me debug a 500 from GET /api/books/999. The response body is
ProblemDetails with traceId "0HN7EXAMPLE" and no stack trace. Walk me
through, one step at a time: searching the server logs for that traceId;
reading the single Error entry with the full exception; using the
correlation scope to see every log line from that request in order;
deciding whether this was really unexpected or an expected case (400,
404 or 409) wrongly thrown as an exception; and the smallest fix. Do
not ask me to paste secrets, tokens or connection strings — identifiers
and redacted log lines only.
```
Acceptance checks: debugging starts from the traceId, not from guessing; the full exception is read server-side only; expected-vs-unexpected is decided explicitly before fixing; no secret or PII is pasted into the chat; the fix keeps the generic 500 body unchanged.

### DotNet4-P5 · Quiz me: expected, unexpected, or never log?
```text
Quiz me on .NET error handling and logging, one question at a time, and
wait for my answer before revealing the correct one. Use a library API,
GET /api/books. Cover: predict 400, 404, 409 or 500 for invalid input, a
missing book, an already-borrowed book and a database outage; name the
five ProblemDetails fields plus one extension; where AddProblemDetails,
UseExceptionHandler and UseStatusCodePages go in Program.cs; rewrite an
interpolated log line with a {BookId} template property; pick the log
level for a milestone, a handled retry and an unhandled exception; what
a correlation scope and traceId are for; three things never to log; and
what MapHealthChecks("/health") returns when a dependency is down. Score
me at the end and re-ask anything I missed.
```
Acceptance checks: questions arrive one at a time with predictions before answers; 400/404/409/500 predictions are all covered; the health-check answer is 503 Unhealthy; final score plus a re-ask of missed questions.


## Worked example
`GET /api/books/1` → `200` + BookDto JSON · missing id → `404` · empty list → `200 []` (never 404).

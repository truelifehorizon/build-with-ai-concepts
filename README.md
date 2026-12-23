# C# Essentials: Async Without Deadlocks — Never Use .Result (Concepts: DotNet1)

Playlist: **dotnet** · Branch: `dotnet/dotnet1-c-essentials-async-without-deadlocks`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

## Copy-paste AI prompts

### DotNet1-P1 · Scaffold a solution with nullable enabled
```text
Explain first, then wait for my approval. Scaffold a .NET 11 solution for a
library API: solution Library.sln containing Library.Api.csproj (web API),
Library.Core.csproj (class library) and Library.Tests.csproj (tests).
Library.Api references Library.Core; tests reference both. Every project
must have <Nullable>enable</Nullable> and <TargetFramework>net11.0</TargetFramework>.
Give me the exact dotnet CLI commands (new sln, new webapi, new classlib,
new xunit or equivalent, sln add, add reference), the folder tree you expect,
and how to verify with dotnet build and dotnet test. Do not add any NuGet
packages beyond the templates without asking me first.
```
Worked example: expected tree `Library.sln`, `Library.Api/Library.Api.csproj`, `Library.Core/Library.Core.csproj`, `Library.Tests/Library.Tests.csproj`; verification `dotnet build` succeeds with 0 warnings and `dotnet test` runs the tests project only.
Acceptance checks: solution compiles nothing itself and groups three projects; every `.csproj` shows `net11.0` and `<Nullable>enable</Nullable>`; project references match the spec; no extra packages; build and test commands given with expected output.

### DotNet1-P2 · Make nullability honest with a record
```text
Refactor this C# for nullable reference types and records, and explain each
change. Context: .NET 11, <Nullable>enable</Nullable>, library API.
Current code: public class BookSummary { public int Id; public string Title;
public string Subtitle; } — Subtitle is sometimes null in the database, and
a lookup can find no book. Requirements: BookSummary becomes a positional
record; Subtitle is string?; the lookup returns BookSummary?; show the
caller handling the null case before using Title, a ?? "Untitled" fallback
for Subtitle, and a with-expression making a corrected copy. Never use
null! to silence a warning. Show before/after and list every compiler
warning your version removes.
```
Worked example: `public record BookSummary(int Id, string Title, string? Subtitle);` then `BookSummary? book = await GetBookAsync(id, ct); if (book is null) { /* handle it */ } else { var label = book.Subtitle ?? "Untitled"; var fixedCopy = book with { Title = "Dune Messiah" }; }` — original unchanged, equality by value.
Acceptance checks: `Subtitle` is `string?` and `Title` stays `string`; lookup return type is `BookSummary?` with an explicit null check before use; no `null!` anywhere; `with` copy leaves the original untouched; warnings listed, not hidden.

### DotNet1-P3 · Remove sync-over-async (.Result / .Wait)
```text
Find and fix sync-over-async in my C# code. I will paste a method that calls
GetBookAsync(42, ct).Result (and possibly .Wait()). Context: .NET 11,
library API, GetBookAsync returns Task<Book?> and takes a CancellationToken.
Tasks: 1) explain which thread blocks and what it waits for, and why that
deadlocks in a desktop/legacy synchronization-context app; 2) state the
ASP.NET Core nuance honestly (no synchronization context, usually no classic
deadlock, but thread-pool starvation and AggregateException wrapping);
3) rewrite the whole call chain async all the way: async Task<Book?>
signatures, await at every level, Async suffix, CancellationToken passed
through. No async void except a genuine event handler. Show before/after.
```
Worked example: before `var book = GetBookAsync(42, ct).Result;` → after `Book? book = await GetBookAsync(42, ct);` inside `public async Task<Book?> LoadBookAsync(int id, CancellationToken ct)`.
Acceptance checks: zero `.Result`/`.Wait()` remain; every caller up the chain is `async` and returns `Task`/`Task<T>`; the same token flows through; deadlock explanation names the blocked thread and the queued continuation; ASP.NET Core nuance stated, not exaggerated.

### DotNet1-P4 · Audit cancellation and ConfigureAwait
```text
Audit this C# async code for cancellation and ConfigureAwait mistakes.
Context: .NET 11, library API at /api/books, reusable library code plus
ASP.NET Core app code. Check: a CancellationToken parameter exists and the
SAME token is passed into every async call (no CancellationToken.None
substituted mid-chain); ThrowIfCancellationRequested before expensive work;
OperationCanceledException is never swallowed or converted to a null/empty
result; ConfigureAwait(false) appears in library code that does not touch a
UI, and is not sprinkled through ASP.NET Core app code where there is no
context to capture. List findings as: line, problem, why it matters, exact
fix. Do not rewrite code until I approve the list.
```
Worked example: finding — `await _books.GetByIdAsync(id, CancellationToken.None)` ignores the caller's token, so a browser disconnect cannot stop the query; fix — pass `ct` unchanged.
Acceptance checks: every async call receives the caller's token; no swallowed `OperationCanceledException`; `ConfigureAwait(false)` justified per location (library yes, ASP.NET Core app normally omitted, UI-resume code never); findings cite exact lines before any rewrite.

### DotNet1-P5 · Quiz me: predict the async outcome
```text
Quiz me on C# async essentials, one question at a time, and wait for my
answer before revealing the correct one. Use a library API, GET
/api/books/42, .NET 11. Cover: predict hang or work for
GetBookAsync(42, ct).Result in a desktop app vs await; which thread blocks
and what the continuation waits for; why ASP.NET Core usually avoids that
exact deadlock yet .Result is still wrong; when ConfigureAwait(false) helps
and when it breaks UI code; what happens when the CancellationToken fires
mid-await; sequential awaits vs Task.WhenAll for independent calls; string
vs string? and what null! really does; record equality and with-expressions.
Score me at the end and re-ask anything I missed.
```
Worked example: Q1 — "Desktop app: `var book = GetBookAsync(42, ct).Result;` The library code awaits without ConfigureAwait(false). Hang or work, and w

## Worked example
`GET /api/books/1` → `200` + BookDto JSON · missing id → `404` · empty list → `200 []` (never 404).

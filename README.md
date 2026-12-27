# C# Async Without Deadlocks: Never Block on .Result — Build with AI: Concepts

Playlist: **dotnet** · Branch: `dotnet/dotnet1-c-essentials-async-without-deadlocks`

Watch the video, predict first, try the prompts below with your AI tool,
compare with `practice/` and the worked example, then verify.

## Copy-paste AI prompts

### DotNet1-P0 · Predict the deadlock (shown and spoken in the video)
```text
Predict first: in a desktop app, a button handler calls GetBookAsync with a cancellation token and then blocks on dot Result, and the window freezes. One, which thread is blocked and what is it waiting for? Two, why can the continuation never run? Three, rewrite the handler so it awaits instead and passes the token through. Explain step by step.
```

### DotNet1-P1 · Scaffold a solution with nullable enabled
```text
Explain first, then wait for my approval. Scaffold a .NET 11 solution for a library API, meaning an Application Programming Interface: solution Library.sln containing Library.Api.csproj as the web API project, Library.Core.csproj as a class library, and Library.Tests.csproj as the tests project. Library.Api references Library.Core and the tests reference both. Every project sets the target framework to net11.0 and Nullable to enable. Give me the exact dotnet commands to create it, the folder tree you expect, and how to verify with dotnet build and dotnet test. Do not add packages beyond the templates without asking me first.
```

### DotNet1-P2 · Make nullability honest with a record
```text
Refactor this C# so nullability is honest, and explain each change. Context: .NET 11, Nullable enabled, library API. The canonical shapes are Book and BookDto, each with Id, Title and AuthorId, plus separate CreateBookDto and UpdateBookDto with a required Title of at most 200 characters, AuthorId of at least 1, and no Id. Show BookDto as a positional record, a lookup that returns BookDto with a question mark because the book may not exist, the caller handling the null case before using Title, and a with-expression making a corrected copy. Never use the null-forgiving operator to silence a warning, and never return the Book entity from the API.
```

### DotNet1-P3 · Remove sync-over-async
```text
Find and fix sync-over-async in my C# code. I will paste a method that blocks on dot Result or dot Wait. Context: .NET 11 library API, the lookup returns a task of BookDto or null and takes a CancellationToken. One, explain which thread blocks and why that deadlocks in a desktop app with a synchronization context. Two, state the ASP.NET Core nuance honestly: no synchronization context, so usually no classic deadlock, but thread-pool starvation and wrapped exceptions. Three, rewrite the whole call chain async all the way, with await at every level and the same token passed through. No async void except a genuine event handler. Show before and after.
```

### DotNet1-P4 · Audit cancellation and ConfigureAwait
```text
Audit this C# async code for cancellation and ConfigureAwait mistakes. Context: .NET 11 library API at slash api slash books, with reusable library code plus ASP.NET Core app code. Check that a CancellationToken parameter exists and the same token is passed into every async call, with no CancellationToken.None substituted mid-chain, that the token is checked before expensive work, and that OperationCanceledException is never swallowed or turned into a null result. Check ConfigureAwait false appears in library code that does not touch a user interface and is not sprinkled through app code. List findings as line, problem, why it matters, exact fix. Do not rewrite code until I approve.
```

### DotNet1-P5 · Quiz me: predict the async outcome
```text
Quiz me on C# async essentials, one question at a time, and wait for my answer before revealing the correct one. Use a library API and a get request for one book, on .NET 11. Cover blocking on dot Result in a desktop app versus awaiting, which thread blocks and what the continuation waits for, why ASP.NET Core usually avoids that exact deadlock yet blocking is still wrong, when ConfigureAwait false helps and when it breaks user-interface code, what happens when the cancellation token fires mid-await, sequential awaits versus Task.WhenAll for independent calls, and nullable types and record equality. Score me at the end and re-ask anything I missed.
```

## Worked example

Blocking (desktop app, freezes):

```csharp
// Button handler on the user-interface thread:
var book = GetBookAsync(id, ct).Result; // thread parks here
// The continuation is queued back to this same thread: deadlock.
```

Fixed (await all the way, same token through every layer):

```csharp
public async Task LoadBookAsync(int id, CancellationToken ct)
{
    BookDto? book = await GetBookAsync(id, ct);
    if (book is null) { ShowNotFound(); return; } // 404 case
    ShowBook(book.Title);                          // 200 case
}
```

In ASP.NET Core there is no synchronization context, so that exact deadlock
usually does not happen, but blocking still wastes a thread, can starve the
thread pool under load, and wraps exceptions. Await in both worlds.

Canonical shapes used throughout: `Book`/`BookDto` with `Id`, `Title`,
`AuthorId`; separate `CreateBookDto`/`UpdateBookDto` with required `Title`
(max 200), `AuthorId` at least 1, and no `Id`; `IBookRepository` with five
methods, `CancellationToken` everywhere, `Task<bool>` update/delete, and the
repository owning `SaveChanges`. The entity never leaves the API.

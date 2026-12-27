# Validation and the Options Pattern in .NET — Build with AI: Concepts

Playlist: **dotnet** · Branch: `dotnet/dotnet5-validation-the-options-pattern`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

Standalone library API (`/api/books`). Canonical contract: Book/BookDto(Id, Title, AuthorId); separate CreateBookDto/UpdateBookDto, each Title `[Required, StringLength(200)]` and AuthorId `[Range(1, int.MaxValue)]`, no Id; IBookRepository with CancellationToken everywhere, `Task<bool>` update/delete, repository owns SaveChanges, AsNoTracking reads ordered by Title. This branch adds: the automatic 400 ValidationProblemDetails body, FluentValidation with an asynchronous author-must-exist check wired to the same 400 shape (choose one system per DTO, never both), and LibraryOptions bound, validated on start, and consumed as a page size. Next: DotNet6, testing and architecture.

## Copy-paste AI prompts

### P0 · Predict first (on-screen prompt, verbatim)
```text
Predict first: a post request to /api/books sends an empty title and authorId 0, and the controller never checks ModelState. What status comes back, which fields appear in errors, and does the action run? Then explain how FluentValidation would check that the author exists, and how ValidateOnStart stops PageSize 500 at startup.
```

### P1 · DataAnnotations and the automatic 400 (build)
```text
Context: ASP.NET Core library API at /api/books with [ApiController]. CreateBookDto and UpdateBookDto each carry only Title and AuthorId, with no Id. Explain first, then add DataAnnotations only: Title [Required, StringLength(200)] and AuthorId [Range(1, int.MaxValue)] on both DTOs. Do not add a manual ModelState check in the action, and tell me why it would never run. Predict three results before I run them: empty title with authorId 0; a title of 201 characters with authorId 7; a valid book with title Dune and authorId 7. Acceptance checks: the first gives an automatic 400 ValidationProblemDetails body with type, title, status and errors keyed Title and AuthorId, and the action and database never run; the second gives 400 naming Title; the valid book gives 201 with a BookDto of Id, Title and AuthorId.
```

### P2 · FluentValidation author-must-exist (build)
```text
Context: ASP.NET Core library API at /api/books. I want one rule DataAnnotations cannot express: the author must exist in the database. Explain first, then switch validation to FluentValidation completely, naming the packages FluentValidation and FluentValidation.DependencyInjectionExtensions. Write CreateBookDtoValidator with Title NotEmpty and MaximumLength(200), AuthorId GreaterThanOrEqualTo(1), and an asynchronous MustAsync author-exists database check that only runs When AuthorId is at least 1, with a clear message. Register the validators, inject IValidator of CreateBookDto into the controller, validate first in the action, group errors by property name, and return the same ValidationProblemDetails shape as the automatic 400. Remove the DataAnnotations from the same fields so rules live in one system only. Acceptance checks: authorId 999 with no such author gives 400 naming AuthorId; authorId 0 gives only the range message and no database check; a valid book gives 201.
```

### P3 · Options pattern with ValidateOnStart (build)
```text
Context: ASP.NET Core Program.cs and appsettings with a Library section holding PageSize 20. Explain first, then create LibraryOptions with a SectionName constant and PageSize [Range(1, 100)] defaulting to 20. Register it with AddOptions, Bind the Library section, ValidateDataAnnotations and ValidateOnStart. Consume it in BooksController.GetAll through IOptionsSnapshot of LibraryOptions to page the results, keeping an empty list as 200 with an empty array. Show me the environment variable override Library__PageSize and predict startup with PageSize 500. Acceptance checks: the app starts at PageSize 20; PageSize 500 refuses to start naming PageSize, before any request; the environment variable overrides without a code change; no secret is placed in appsettings.
```

### P4 · Audit my IOptions choice (review)
```text
Audit this code and tell me, for each consumer, whether IOptions, IOptionsSnapshot or IOptionsMonitor of LibraryOptions is correct: [PASTE REGISTRATION AND CONSUMERS]. Flag specifically a snapshot injected into a singleton, plain IOptions used where configuration changes must be seen, and a monitor read once and cached forever. For each finding give the line, the lifetime problem and the smallest fix. Do not change code until I approve. Acceptance checks: every consumer is classified by lifetime, any snapshot-into-singleton captive dependency is flagged, and fixes name the exact interface swap.
```

### P5 · Quiz me: predict the failure (predict-first)
```text
Quiz me one question at a time and wait for my answer before revealing the correct one. Use a library API at /api/books, CreateBookDto with Title required, maximum length 200, and AuthorId at least 1, plus LibraryOptions validated on start. Cover: predict 400 or 201 for an empty title with authorId 0 and whether the action and database run; which fields appear in the errors object; DataAnnotations or FluentValidation for an asynchronous author-must-exist check, and why not both; PageSize 500 at startup or on first request; and IOptions, IOptionsSnapshot or IOptionsMonitor in a controller and in a background service. Score me at the end and re-ask anything I missed.
```

## Worked example
POST /api/books with `{ "title": "", "authorId": 0 }` gives an automatic `400` ValidationProblemDetails body with `type`, `title`, `status` 400 and `errors` keyed `Title` ("The Title field is required.") and `AuthorId` (range message); the action and database never run. A valid `{ "title": "Dune", "authorId": 7 }` gives `201` with a BookDto. With FluentValidation instead, `authorId` 999 with no such author gives `400` naming AuthorId ("Author 999 does not exist."), in the same shape. `Library:PageSize` 500 makes the host refuse to start with an OptionsValidationException naming PageSize; `Library__PageSize=50` overrides it without a code change. Empty list stays `200 []`, never 404.

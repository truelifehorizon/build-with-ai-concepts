# Thin Controllers & Correct Status Codes in .NET — Build with AI: Concepts

Playlist: **controllers** · Branch: `controllers/controllers2-thin-controllers-correct-status-codes-i`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

## Copy-paste AI prompts for your own project

**1. Review one action (the prompt from the video — predict first):**
> I will paste a BooksController action for a library API below. Review it: is the controller thin, which status code does each path return, and do any entity or exception details leak? Suggest the smallest fix, and explain in plain language.

**2. Generate a thin action:**
> Write a thin ASP.NET Core controller action for POST /api/books. It accepts a CreateBookDto (Title, Author, Genre, Price), maps it to a new Book, saves it through IBookRepository.AddAsync(book, ct), and returns CreatedAtAction with a BookDto. No business rules, no DbContext, no entity in the response. Explain each line in plain language.

**3. Audit the statuses:**
> Here is my BooksController. List every return path in every action with its status code. Flag any path that returns 200 for an error, 404 for an empty list, or a body with 204. Suggest the correct result helper (Ok, CreatedAtAction, NoContent, NotFound, BadRequest) for each.

**4. Standardise errors:**
> Show me how to register problem details (RFC 9457) in Program.cs with AddProblemDetails, UseExceptionHandler, and UseStatusCodePages, so 404 and validation 400 responses share one shape with an errors object keyed by field. Show the exact JSON for a missing Title, and how Angular reads it to display the error under the Title input.

**5. Async check:**
> Review this controller for async mistakes: missing CancellationToken, tokens not passed to the repository, .Result or .Wait() blocking, and catch blocks that turn cancellation into a 500. Suggest the smallest fix for each, and explain in plain language.


## Worked example
`GET /api/books/1` → `200` + BookDto JSON · missing id → `404` · empty list → `200 []` (never 404).

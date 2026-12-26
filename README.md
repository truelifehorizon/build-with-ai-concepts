# Thin Controllers and Correct Status Codes in .NET — Build with AI: Concepts (Controllers 2)

Playlist: **controllers** · Branch: `controllers/controllers2-thin-controllers-correct-status-codes-i`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

Standalone library API (`/api/books`). Canonical contract: Book/BookDto carry Id, Title, AuthorId; separate CreateBookDto/UpdateBookDto (Title `[Required, StringLength(200)]`, AuthorId `[Range(1, int.MaxValue)]`, no Id); IBookRepository with CancellationToken everywhere, `Task<bool>` update/delete (false means missing), repository owns SaveChanges, AsNoTracking reads ordered by Title. Thin controller: route, bind, delegate, reply. No manual ModelState check — `[ApiController]` returns automatic 400 before the action runs. Empty list is `200 []`, never 404. Next: Controllers 3, build and test a controller with AI.

## Copy-paste AI prompts for your own project

**CTRL2-P1 — Review one action (the prompt from the video, predict first):**
> Review this BooksController action for a library API: it queries the database context directly, returns the Book entities with Ok, and catches every exception and returns Ok with the exception message. Is the controller thin? Which status should each path return? What leaks? Suggest the smallest fix and explain in plain language.

**CTRL2-P2 — Generate a thin action:**
> Write a thin ASP.NET Core controller action for POST /api/books. It accepts a CreateBookDto (Title required, maximum 200 characters; AuthorId at least 1; no Id) plus a CancellationToken, maps it to a new Book with Title and AuthorId, saves it through IBookRepository.AddAsync(book, ct), and returns CreatedAtAction pointing at GetById with a BookDto (Id, Title, AuthorId). No business rules, no DbContext, no entity in the response, and no SaveChanges in the controller. Explain each line in plain language.

**CTRL2-P3 — Audit the statuses:**
> Here is my BooksController. List every return path in every action with its status code. Flag any path that returns 200 for an error, 404 for an empty list, or a body with 204. Say which 400 responses are automatic validation and which, if any, need a hand-written BadRequest for a semantically invalid request the action detects. Suggest the correct result helper (Ok, CreatedAtAction, NoContent, NotFound, BadRequest) for each path.

**CTRL2-P4 — Standardise errors:**
> Show me how to register problem details (RFC 9457) in Program.cs with AddProblemDetails, UseExceptionHandler, and UseStatusCodePages, so 404 and validation 400 responses share one application/problem+json shape. Show the exact code that produces a 404 body with a detail sentence naming the missing book id, the exact JSON it produces, and how Angular reads the errors object to display the Title error under the Title input. The code and the JSON must match.

**CTRL2-P5 — Async and leak check:**
> Review this controller for async and leak mistakes: missing CancellationToken, tokens not passed to the repository, blocking on Result or Wait, catch blocks that turn cancellation into a 500, entities returned instead of DTOs, and exception details sent to the client. Suggest the smallest fix for each, and explain in plain language.

## Worked example
`GET /api/books/42` gives `200` plus `{ "id": 42, "title": "Dune", "authorId": 7 }`; `GET /api/books/99` gives `404` problem details; empty list gives `200 []`. Valid `POST /api/books` gives `201` with a Location header; missing title gives automatic `400` naming Title and nothing is saved. `PUT`/`DELETE` give `204` when the book exists and `404` when it does not.

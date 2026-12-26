# Build & Test a Controller with AI — One Endpoint at a Time (Controllers 3)

Playlist: **controllers** · Branch: `controllers/controllers3-build-test-a-controller-with-ai`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

Standalone library API (`/api/books`). Canonical contract: Book/BookDto carry Id, Title, AuthorId; separate CreateBookDto/UpdateBookDto (Title `[Required, StringLength(200)]`, AuthorId `[Range(1, int.MaxValue)]`, no Id); IBookRepository with CancellationToken everywhere, `Task<bool>` update/delete (false means missing), repository owns SaveChanges, AsNoTracking reads ordered by Title. Thin controller: route, bind, delegate, reply. No manual ModelState check — `[ApiController]` returns automatic 400 before the action runs. Empty list is `200 []`, never 404. Next: Securing APIs, starting with OAuth and OpenID Connect.

## Copy-paste AI prompts for your own project

### CTRL3-P1 · Skeleton + GET list (200, empty 200 [])
```text
Context: ASP.NET Core, route api/books. Book/BookDto carry Id, Title, AuthorId
with BookDto.From(Book). IBookRepository.GetAllAsync(CancellationToken ct)
returns Task<List<Book>>; the repository owns saving.
Task: create the BooksController skeleton ([ApiController], [Route("api/books")],
explicit constructor storing IBookRepository in a readonly field) plus
GET /api/books only. Rules: async; GetAll(CancellationToken ct) passes ct to
GetAllAsync(ct); return 200 with List<BookDto> mapped via BookDto.From; an
empty list is 200 with [], never 404; never return the Book entity.
Explain first, then code. Acceptance: GET /api/books empty gives 200 [];
with books present gives 200 and the list.
```

### CTRL3-P2 · GET one (200 / 404)
```text
Context: existing BooksController (api/books, explicit ctor, readonly field),
IBookRepository.GetByIdAsync(int id, CancellationToken ct) returns Task<Book?>,
BookDto.From(Book) maps Id, Title, AuthorId.
Task: add GET /api/books/{id} only, as GetById(int id, CancellationToken ct).
Rules: async, pass ct through; found gives 200 with BookDto; missing gives 404;
the null check (if (book is null) return NotFound();) must come before Ok.
Explain first, then code. Acceptance: GET /api/books/42 (exists) gives 200;
GET /api/books/99 (missing) gives 404.
```

### CTRL3-P3 · POST create (201 + Location / automatic 400)
```text
Context: existing BooksController, IBookRepository.AddAsync(Book, ct) saves
(repository owns SaveChanges), BookDto.From, and CreateBookDto with Title
[Required, StringLength(200)] and AuthorId [Range(1, int.MaxValue)].
Task: add POST /api/books only, as Create(CreateBookDto dto, CancellationToken ct).
Rules: async, pass ct through; do NOT add a manual ModelState check, because
[ApiController] returns an automatic 400 with field errors before the action
runs and nothing is saved; valid input maps Title/AuthorId into a new Book,
awaits AddAsync(book, ct), and returns CreatedAtAction(nameof(GetById),
new { id = book.Id }, BookDto.From(book)) for 201 plus a Location header.
DTO in, DTO out. Explain first, then code. Acceptance:
POST {"title":"Dune","authorId":7} gives 201 and Location opens the new book;
POST {"authorId":7} gives 400 naming Title.
```

### CTRL3-P4 · PUT update alone (204 / 404 / automatic 400)
```text
Context: existing BooksController, UpdateBookDto with Title
[Required, StringLength(200)] and AuthorId [Range(1, int.MaxValue)],
IBookRepository.UpdateAsync(Book, ct) returns Task<bool> (false means missing;
repository copies Title/AuthorId onto the stored book and saves).
Task: add PUT /api/books/{id} only, as
Update(int id, UpdateBookDto dto, CancellationToken ct). Rules: async, pass ct
through; no manual ModelState check (invalid input is an automatic 400, action
never runs, nothing saved); build a Book with Id, Title, AuthorId, await
UpdateAsync(book, ct); true gives NoContent() 204, false gives NotFound() 404.
Explain first, then code. Acceptance: PUT /api/books/42 valid gives 204;
PUT /api/books/99 gives 404; PUT with missing title gives 400.
```

### CTRL3-P5 · DELETE alone (204 / 404)
```text
Context: existing BooksController, IBookRepository.DeleteAsync(int id, ct)
returns Task<bool> (false means missing; repository deletes by id and saves).
Task: add DELETE /api/books/{id} only, as Delete(int id, CancellationToken ct).
Rules: async, pass ct through; do not load the book in the controller first;
true gives NoContent() 204 with no body, false gives NotFound() 404.
Explain first, then code. Acceptance: DELETE /api/books/42 gives 204 and a
following GET gives 404; DELETE /api/books/99 gives 404.
```

### CTRL3-P6 · Review generated code (nine checks)
```text
Review this controller action against these nine rules and list every violation
with the exact line: 1) status codes exactly as specified (200/201/204/400/404);
2) DTO in and DTO out, actually mapped, no entity returned; 3) null or false
check giving 404 before any Ok/NoContent; 4) invalid input giving automatic 400
with nothing saved; 5) async all the way, CancellationToken passed through, no
.Result or .Wait(); 6) route and verb attributes match the endpoint; 7) POST
returns 201 with a Location header that opens the new resource; 8) no manual
ModelState check; 9) repository owns saving, controller never calls SaveChanges.
Do not rewrite yet: report first, wait for my approval.
[paste action]
```

### CTRL3-P7 · Unit tests with a fake repository
```text
Context: BooksController(IBookRepository) with GetAll, GetById, Create, Update,
Delete as built in CTRL3-P1 to P5; xUnit. Canonical contract: Book/BookDto Id,
Title, AuthorId; CreateBookDto/UpdateBookDto Title [Required, StringLength(200)],
AuthorId [Range(1, int.MaxValue)]; IBookRepository methods all take a
CancellationToken, UpdateAsync/DeleteAsync return Task<bool>.
Task: write FakeBookRepository implementing IBookRepository over an in-memory
List<Book> (constructor takes params Book[] seed; AddAsync assigns the next Id;
UpdateAsync copies Title/AuthorId and returns true/false; DeleteAsync removes
by id and returns true/false), then unit tests passing CancellationToken.None:
GetById found gives OkObjectResult 200 with the BookDto; GetById missing gives
NotFoundResult 404; Create valid gives CreatedAtActionResult 201 with action
GetById and the new id in RouteValues; Update existing gives NoContentResult
204; Delete existing gives 204; Delete missing gives 404; GetAll on an empty
fake gives 200 with an empty list. Explain each assertion in plain language.
Acceptance: all tests pass with no database running.
```

### CTRL3-P8 · Integration test setup + automatic 400 test
```text
Context: ASP.NET Core BooksController at api/books with [ApiController] and
CreateBookDto (Title required, AuthorId at least 1). The automatic 400 happens
in the real pipeline before the action runs, so a unit test calling the action
directly cannot prove it.
Task: set up an xUnit integration test project referencing the API project with
packages Microsoft.AspNetCore.Mvc.Testing and xunit; make Program visible to
tests (public partial class Program { } at the end of Program.cs, or
InternalsVisibleTo); replace IBookRepository with FakeBookRepository in test
services via WithWebHostBuilder and ConfigureTestServices so no real database
is needed. Then write one test with WebApplicationFactory<Program>: create the
client, PostAsJsonAsync("/api/books", new { authorId = 7 }), assert
HttpStatusCode.BadRequest (400), read the body as a string, and assert it
contains "Title". Explain each setup step in plain language.
Acceptance: the test passes and fails if [ApiController] validation is removed.
```

### CTRL3-P9 · On-screen prompt (predict first, shown = spoken = here)
```text
Here is my BooksController GetById action. Paste your GetById action here before sending. Predict first: what status does GET /api/books/42 return if book 42 exists, and what status does GET /api/books/99 return if it does not? Then write xUnit tests using a fake IBookRepository and CancellationToken.None proving 200 and 404. Explain each assertion in plain language.
```
Paste this GetById action where the prompt says:
```csharp
[HttpGet("{id:int}")]
public async Task<ActionResult<BookDto>> GetById(int id, CancellationToken ct)
{
    var book = await _books.GetByIdAsync(id, ct);
    if (book is null) return NotFound();  // 404
    return Ok(BookDto.From(book));        // 200
}
```

## Worked example
`GET /api/books/42` gives `200` plus `{ "id": 42, "title": "Dune", "authorId": 7 }`; `GET /api/books/99` gives `404` problem details; empty list gives `200 []`. Valid `POST /api/books` gives `201` with a Location header; missing title gives automatic `400` naming Title and nothing is saved. `PUT`/`DELETE` give `204` when the book exists and `404` when it does not.

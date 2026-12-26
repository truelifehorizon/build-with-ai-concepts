# Controllers in ASP.NET Core: Anatomy, Routing & Model Binding — Concepts (Controllers 1)

Playlist: **controllers** · Branch: `controllers/controllers1-controllers-in-asp-net-core-anatomy-rou`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

Standalone library API (`/api/books`). Canonical contract: Book/BookDto carry Id, Title, AuthorId; separate CreateBookDto/UpdateBookDto (Title `[Required, StringLength(200)]`, AuthorId `[Range(1, int.MaxValue)]`, no Id); IBookRepository with CancellationToken everywhere, `Task<bool>` update/delete (false means missing), repository owns SaveChanges, AsNoTracking reads ordered by Title. Thin controller: route, bind, delegate, reply. No manual ModelState check — `[ApiController]` returns automatic 400 before the action runs. Empty list is `200 []`, never 404. Next: Controllers 2, thin controllers and correct status codes.

## Copy-paste AI prompts for your own project

### CTRL1-P1 · Create a controller with routing (setup/build)

```text
Context: ASP.NET Core API, library example. I already have Book (Id, Title,
AuthorId, plus entity-only fields), BookDto (Id, Title, AuthorId, with a
static BookDto.From(Book) mapper), CreateBookDto and UpdateBookDto (Title
[Required, StringLength(200)], AuthorId [Range(1, int.MaxValue)], no Id), and
IBookRepository with Task<List<Book>> GetAllAsync(CancellationToken),
Task<Book?> GetByIdAsync(int, CancellationToken), Task AddAsync(Book,
CancellationToken), Task<bool> UpdateAsync(Book, CancellationToken) and
Task<bool> DeleteAsync(int, CancellationToken), where false means missing,
the repository owns SaveChanges, and reads are AsNoTracking ordered by Title.
Task: create BooksController : ControllerBase with [ApiController] and the
explicit [Route("api/books")], constructor-injecting IBookRepository into a
private readonly field, and show me the minimal Program.cs lines
(AddControllers, AddScoped<IBookRepository, EfBookRepository>,
MapControllers) and where each one goes. Explain first what URL the
[controller] token would have produced and why we choose the explicit route
instead, then wait for my approval before coding.
Acceptance check: tell me the exact base URL of every action you will add.
```

### CTRL1-P2 · Add the five actions with correct binding (build)

```text
Context: BooksController from CTRL1-P1 ([ApiController],
[Route("api/books")], IBookRepository injected into a private readonly
field, canonical Book/BookDto/CreateBookDto/UpdateBookDto/IBookRepository
as described there). CancellationToken goes in every action and is passed
through to the repository. The controller never calls SaveChanges.
Task: add these actions, explaining each attribute before coding, then wait
for approval:
- [HttpGet] GetAll([FromQuery] string? title, [FromQuery] int page = 1,
  CancellationToken ct) returning Task<ActionResult<List<BookDto>>>; filter
  by title when supplied, ten per page, map with BookDto.From; an empty
  result is 200 with [], never 404.
- [HttpGet("{id:int}")] GetById(int id, CancellationToken ct) returning
  Task<ActionResult<BookDto>>; null check gives NotFound() (404), else
  Ok(BookDto.From(book)) (200).
- [HttpPost] Create([FromBody] CreateBookDto input, CancellationToken ct)
  returning Task<ActionResult<BookDto>>; map input to a new Book (server
  assigns Id), AddAsync, then CreatedAtAction(nameof(GetById),
  new { id = dto.Id }, dto) for 201 plus a Location header.
- [HttpPut("{id:int}")] Update(int id, [FromBody] UpdateBookDto input,
  CancellationToken ct) returning Task<IActionResult>; build a Book with
  that Id, UpdateAsync returns false for missing, so NoContent() (204) or
  NotFound() (404).
- [HttpDelete("{id:int}")] Delete(int id, CancellationToken ct) returning
  Task<IActionResult>; DeleteAsync returns false for missing, so
  NoContent() (204) or NotFound() (404).
No entity type may appear in any signature. Do not add a manual ModelState
check: [ApiController] returns automatic 400 for an invalid DTO before the
action runs.
Acceptance checks (give me curl commands): GET /api/books?title=dune&page=2
gives 200; GET /api/books/99999 gives 404; GET /api/books/abc gives 404
(route constraint); POST {"title":"","authorId":7} gives 400 naming Title,
and the action does not run; POST {"title":"Dune","authorId":0} gives 400
(Range); valid POST gives 201 and the Location header opens the new book;
DELETE then DELETE again gives 204 then 404.
```

### CTRL1-P3 · Header binding for metadata (build)

```text
Context: BooksController as above. Task: add
[HttpGet("search")] Search([FromQuery] string q,
[FromHeader(Name = "X-Library-Branch")] string? branch, CancellationToken ct)
returning Task<ActionResult<List<BookDto>>>, filtering books by title
containing q. The branch header is read and echoed back in a response
header only; do not filter by branch, because Book has no branch field.
Explain first: why the header needs Name = "X-Library-Branch" (headers are
never inferred), why "search" does not clash with "{id:int}", what branch
is when the header is absent, and what happens when q is missing. Wait for
approval, then code. Note: sending a custom header from a browser triggers
a CORS preflight; do not teach CORS here, just flag it.
Acceptance checks (curl): GET /api/books/search?q=dune with header
X-Library-Branch: central gives 200 and echoes the branch header; the same
request without the header still gives 200 with branch null; GET
/api/books/search with no q gives automatic 400, not an empty search.
```

### CTRL1-P4 · Predict routing + binding (on-screen prompt, verbatim)

```text
Predict first: a request arrives, POST /api/books with JSON { "title": "", "authorId": 7 }. 1) Which action runs, and what does model binding fill in? 2) What status comes back, and does the action code run at all? 3) What changes if the title is "Dune" and authorId is 7? Explain step by step.
```

## Worked example
`GET /api/books/42` gives `200` plus `{ "id": 42, "title": "Dune", "authorId": 7 }`; `GET /api/books/99` gives `404` problem details; empty list gives `200 []`. Valid `POST /api/books` gives `201` with a Location header; missing title gives automatic `400` naming Title and nothing is saved. `PUT`/`DELETE` give `204` when the book exists and `404` when it does not.

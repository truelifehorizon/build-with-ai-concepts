# Build & Test a Controller with AI — One Endpoint at a Time (Controllers Part 3)

Playlist: **controllers** · Branch: `controllers/controllers3-build-test-a-controller-with-ai`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

## Copy-paste AI prompts (full form, one endpoint at a time)

### CTRL3-P1 · Skeleton + GET list
```text
Context: ASP.NET Core BooksController, IBookRepository with
Task<IReadOnlyList<Book>> GetAllAsync(), and BookDto with static
BookDto.From(Book). Task: create the controller skeleton
([ApiController], [Route("api/books")], primary-constructor injection of
IBookRepository) plus GET /api/books only. Rules: async all the way;
return 200 with a list of BookDto; an empty list is 200 with [], never
404; map every book with BookDto.From; never return the Book entity.
Explain first, then code. Acceptance checks: GET /api/books on an empty
database returns 200 []; with books present it returns 200 and the list.
```

### CTRL3-P2 · GET one (200 / 404)
```text
Context: existing ASP.NET Core BooksController (route api/books),
IBookRepository.GetByIdAsync(int) returning Task<Book?>, BookDto.From.
Task: add GET /api/books/{id} only. Rules: async; book found -> 200 with
BookDto; book missing -> 404; the null check (if (book is null) return
NotFound();) must come before Ok. Explain first, then code. Acceptance
checks: GET /api/books/42 (exists) -> 200; GET /api/books/99 (missing)
-> 404.
```

### CTRL3-P3 · POST create (201 / 400)
```text
Context: existing BooksController, IBookRepository.AddAsync(Book),
BookDto.From, and BookInputDto with [Required] Title and Author.
Task: add POST /api/books only. Rules: async; invalid input -> 400 with
field errors and nothing saved (check ModelState, return
ValidationProblem(ModelState)); valid input -> map BookInputDto into a
new Book, await AddAsync, return CreatedAtAction(nameof(GetOne),
new { id = book.Id }, BookDto.From(book)) so the status is 201 with a
Location header. DTO in, DTO out. Explain first, then code. Acceptance
checks: POST {"title":"Dune","author":"Frank Herbert"} -> 201 and
Location opens the new book; POST {"author":"Frank Herbert"} -> 400
naming the title field.
```

### CTRL3-P4 · PUT update (204 / 404 / 400)
```text
Context: existing BooksController, GetByIdAsync, UpdateAsync(Book),
BookInputDto with [Required] Title and Author. Task: add
PUT /api/books/{id} only. Rules: async; invalid input -> 400, nothing
saved; book missing -> 404 (null check first); success -> copy Title and
Author from the DTO onto the found book, await UpdateAsync, return
NoContent() (204). Explain first, then code. Acceptance checks:
PUT /api/books/42 with valid data -> 204; PUT /api/books/99 -> 404;
PUT with missing title -> 400.
```

### CTRL3-P5 · DELETE (204 / 404)
```text
Context: existing BooksController, GetByIdAsync, DeleteAsync(Book).
Task: add DELETE /api/books/{id} only. Rules: async; book missing ->
404 (null check first); success -> await DeleteAsync(book), return
NoContent() (204). Explain first, then code. Acceptance checks:
DELETE /api/books/42 -> 204 and a following GET returns 404;
DELETE /api/books/99 -> 404.
```

### CTRL3-P6 · Review generated code (checklist prompt)
```text
Review this controller action against these rules and list every
violation with the exact line: 1) status codes exactly as specified
(200/201/204/400/404); 2) DTO in and DTO out, actually mapped, no entity
returned; 3) null check giving 404 before any Ok; 4) invalid input
giving 400 with nothing saved; 5) async all the way, awaited, no
.Result or .Wait(); 6) route and verb attributes match the endpoint.
Do not rewrite yet — report first, wait for my approval.
[paste action]
```

### CTRL3-P7 · Unit tests with a fake repository
```text
Context: BooksController(IBookRepository) with GetOne and Create as
shown, xUnit. Task: write a FakeBookRepository implementing
IBookRepository over an in-memory List<Book> (constructor takes
params Book[] seed; AddAsync assigns the next Id), then four tests:
GetOne found -> OkObjectResult, 200; GetOne missing -> NotFoundResult
(404); Create valid -> CreatedAtActionResult, 201; Create invalid
(add a ModelState error for Title first) -> ObjectResult, 400.
Explain each assertion in plain language. Acceptance check: all four
tests pass with no database running.
```

### CTRL3-P8 · On-screen prompt (predict first)
```text
Here is my BooksController action:
[paste GetOne code]
Predict first: what status for GET /api/books/42 if book 42 exists,
and GET /api/books/99 if it does not? Then write xUnit tests with a
fake IBookRepository proving 200 and 404. Explain each assertion in
plain language.
```


## Worked example
`GET /api/books/1` → `200` + BookDto JSON · missing id → `404` · empty list → `200 []` (never 404).

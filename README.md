# Repository Pattern 2: Build It with AI in 5 Small Prompts — Build with AI: Concepts

Playlist: **repository** · Branch: `repository/repository2-repository-pattern-2-build-it-with-ai-in`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

## Full copy-paste prompts (verbatim, with acceptance checks)

### Step 1 · Interface prompt
```text
Context: ASP.NET Core library API, EF Core, entity Book (int Id, string Title, string Author). The controller currently uses LibraryDbContext directly at /api/books.
Task: create ONLY the interface IBookRepository with exactly these methods: GetAllAsync returning Task<IReadOnlyList<Book>>, GetByIdAsync(int id) returning Task<Book?> (null when missing), AddAsync(Book), UpdateAsync(Book) returning Task<bool> (false when missing), DeleteAsync(int id) returning Task<bool> (false when missing). Every method takes CancellationToken ct = default.
Constraints: no IQueryable in any signature, no generic repository, no implementation yet. Explain each signature in one line, then show the code.
Acceptance checks: exactly five methods; cancellation token on all five; missing-book behaviour is null/false, never an exception.
```

### Step 2 · EF Core implementation prompt
```text
Context: here is IBookRepository: [PASTE INTERFACE]. LibraryDbContext has DbSet<Book> Books.
Task: implement EfBookRepository : IBookRepository, receiving LibraryDbContext by constructor injection. Do not change the interface.
Rules: reads (GetAllAsync ordered by Title, GetByIdAsync) use AsNoTracking(); writes load the tracked entity first and return false when it does not exist; the repository owns SaveChangesAsync — it is called inside Add/Update/Delete and nowhere else; pass the CancellationToken into every EF Core async call; no IQueryable leaves the class.
Explain tracking vs AsNoTracking in this code first, then show the complete class.
Acceptance checks: compiles against the unchanged interface; Update copies Title and Author onto the tracked entity; every async EF call receives ct.
```

### Step 3 · DI registration prompt
```text
Context: ASP.NET Core Program.cs, IBookRepository and EfBookRepository exist, LibraryDbContext is already registered with AddDbContext.
Task: register the repository with builder.Services.AddScoped<IBookRepository, EfBookRepository>(); and show exactly where the line goes.
Explain why Scoped matches the DbContext lifetime and why Singleton would break (one DbContext shared across requests). Change nothing else.
Acceptance checks: one new line only; app starts; no "unable to resolve service for IBookRepository" error.
```

### Step 4 · Controller refactor prompt
```text
Context: BooksController at /api/books currently injects LibraryDbContext. IBookRepository is registered as scoped. DTOs: BookDto(int Id, string Title, string Author), CreateBookDto(string Title, string Author).
Task: refactor the controller to inject IBookRepository instead of the DbContext. GET returns 200 with BookDto list (empty list is still 200, never 404); GET {id} returns 404 when the repository returns null, else 200 with the DTO; POST creates a Book from CreateBookDto, calls AddAsync, returns 201 via CreatedAtAction(nameof(GetById), new { id = book.Id }, dto); PUT {id} returns 204 when UpdateAsync returns true, else 404; DELETE {id} returns 204 when DeleteAsync returns true, else 404. Pass CancellationToken through every action.
Constraints: controller must not reference LibraryDbContext or SaveChanges; routes and JSON shapes unchanged. Show the complete controller.
Acceptance checks: GET /api/books → 200 JSON array; GET /api/books/999 → 404; POST {"title":"Emma","author":"Jane Austen"} → 201 with new id; PUT/DELETE missing id → 404, existing id → 204.
```

### Step 5 · Fake repository tests prompt
```text
Context: BooksController depends only on IBookRepository: [PASTE INTERFACE]. xUnit test project.
Task: write FakeBookRepository implementing the full interface over a public List<Book> Books (all five methods, no database), then two tests: GetById with an empty fake returns NotFoundResult; GetById with one seeded book returns OkObjectResult containing that book's BookDto.
Constraints: no mocking library, no EF Core in the fake. Show complete code.
Acceptance checks: both tests pass; swapping FakeBookRepository for EfBookRepository needs no controller change.
```

### On-screen prompt (verbatim, scene 12)
```text
Add an author repository to my library API using the same five steps: interface, EF Core implementation, add scoped registration, controller refactor, and a fake for tests. Reads must use as no tracking, the repository owns save changes, and no queryable type may leave the interface. Explain each step before writing its code.
```


## Worked example
`GET /api/books/1` → `200` + BookDto JSON · missing id → `404` · empty list → `200 []` (never 404).

# Repository Pattern 2: Build It with AI in 5 Small Prompts — Build with AI: Concepts

Playlist: **repository** · Branch: `repository/repository2-repository-pattern-2-build-it-with-ai-in`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

Canonical contract (both Repository videos): Book(Id, Title, AuthorId); five methods with CancellationToken; UpdateAsync/DeleteAsync return Task of bool, false when missing; no SaveChangesAsync on the interface — the repository owns SaveChanges and the controller never saves.

### Step 1 · Interface prompt

On-screen prompt (shown and spoken verbatim):

```text
Create only the IBookRepository interface for Book with Id, Title and AuthorId. Use exactly five methods: GetAllAsync, GetByIdAsync, AddAsync, UpdateAsync and DeleteAsync, each with a CancellationToken. GetAllAsync returns a task of a read-only list of Book. GetByIdAsync returns a task of Book or null. AddAsync returns a task. UpdateAsync and DeleteAsync return a task of bool, false when the book is missing. No IQueryable, no generic repository, and explain each return type.
```

Full copy-paste form:

```text
Context: ASP.NET Core library API, EF Core (Entity Framework Core), entity Book (int Id, string Title, int AuthorId). The controller currently uses LibraryDbContext directly at /api/books.
Task (on-screen prompt, verbatim): Create only the IBookRepository interface for Book with Id, Title and AuthorId. Use exactly five methods: GetAllAsync, GetByIdAsync, AddAsync, UpdateAsync and DeleteAsync, each with a CancellationToken. GetAllAsync returns a task of a read-only list of Book. GetByIdAsync returns a task of Book or null. AddAsync returns a task. UpdateAsync and DeleteAsync return a task of bool, false when the book is missing. No IQueryable, no generic repository, and explain each return type.
Exact signatures: Task<IReadOnlyList<Book>> GetAllAsync(CancellationToken ct = default); Task<Book?> GetByIdAsync(int id, CancellationToken ct = default); Task AddAsync(Book book, CancellationToken ct = default); Task<bool> UpdateAsync(Book book, CancellationToken ct = default); Task<bool> DeleteAsync(int id, CancellationToken ct = default). No SaveChangesAsync on the interface.
Acceptance checks: exactly five methods; CancellationToken on all five; missing-book behaviour is null/false, never an exception; no IQueryable anywhere.
```

### Step 2 · EF Core implementation prompt

On-screen prompt (shown and spoken verbatim):

```text
Implement EfBookRepository for this exact IBookRepository using Entity Framework Core. Do not change the interface. Reads use AsNoTracking and GetAllAsync orders by Title. Writes load the tracked book, copy Title and AuthorId, and the repository alone calls SaveChangesAsync. Pass the CancellationToken to every database call.
```

Full copy-paste form:

```text
Context: here is IBookRepository: [PASTE INTERFACE]. LibraryDbContext has DbSet<Book> Books; Book is (int Id, string Title, int AuthorId).
Task (on-screen prompt, verbatim): Implement EfBookRepository for this exact IBookRepository using Entity Framework Core. Do not change the interface. Reads use AsNoTracking and GetAllAsync orders by Title. Writes load the tracked book, copy Title and AuthorId, and the repository alone calls SaveChangesAsync. Pass the CancellationToken to every database call.
Rules: GetAllAsync uses AsNoTracking() and orders by Title; GetByIdAsync uses AsNoTracking() and returns null when missing; UpdateAsync/DeleteAsync load the tracked entity first and return false when it does not exist; Update copies Title and AuthorId onto the tracked entity; SaveChangesAsync(ct) is called inside Add/Update/Delete and nowhere else; pass ct into every EF Core async call; no IQueryable leaves the class.
Acceptance checks: compiles against the unchanged interface; every async EF call receives ct; controller needs no SaveChanges call.
```

### Step 3 · DI registration prompt

On-screen prompt (shown and spoken verbatim):

```text
Register IBookRepository with EfBookRepository in Program.cs using AddScoped. Show exactly where the line goes, explain why scoped matches the database context lifetime, and change nothing else.
```

Full copy-paste form:

```text
Context: ASP.NET Core Program.cs, IBookRepository and EfBookRepository exist, LibraryDbContext is already registered with AddDbContext. DI means dependency injection.
Task (on-screen prompt, verbatim): Register IBookRepository with EfBookRepository in Program.cs using AddScoped. Show exactly where the line goes, explain why scoped matches the database context lifetime, and change nothing else.
Exact line: builder.Services.AddScoped<IBookRepository, EfBookRepository>(); Explain why Scoped matches the DbContext lifetime and why Singleton would break (one DbContext shared across requests). Change nothing else. Note: if the line is missing, the app can still start; the first request fails with InvalidOperationException: Unable to resolve service for type 'IBookRepository' while attempting to activate 'BooksController' (unless DI validation on build is enabled).
Acceptance checks: one new line only; first GET /api/books succeeds; no unable-to-resolve-service error.
```

### Step 4 · Controller refactor prompt

On-screen prompt (shown and spoken verbatim):

```text
Refactor BooksController to inject IBookRepository instead of the database context. Use BookDto with Id, Title and AuthorId, and CreateBookDto and UpdateBookDto with Title and AuthorId. Return 200 for reads, 201 for create, 204 for update and delete, and 404 when a book is missing. Pass the CancellationToken through, and never call SaveChanges in the controller.
```

Full copy-paste form:

```text
Context: BooksController at /api/books currently injects LibraryDbContext. IBookRepository is registered as scoped. DTO means Data Transfer Object. DTOs: BookDto(int Id, string Title, int AuthorId), CreateBookDto(string Title, int AuthorId), UpdateBookDto(string Title, int AuthorId).
Task (on-screen prompt, verbatim): Refactor BooksController to inject IBookRepository instead of the database context. Use BookDto with Id, Title and AuthorId, and CreateBookDto and UpdateBookDto with Title and AuthorId. Return 200 for reads, 201 for create, 204 for update and delete, and 404 when a book is missing. Pass the CancellationToken through, and never call SaveChanges in the controller.
Details: GET returns 200 with the BookDto list (empty list is still 200 [], never 404); GET {id} returns 404 when the repository returns null, else 200 with the DTO; POST creates a Book from CreateBookDto, calls AddAsync(book, ct), returns 201 via CreatedAtAction(nameof(GetById), new { id = book.Id }, dto); PUT {id} returns 204 when UpdateAsync returns true, else 404; DELETE {id} returns 204 when DeleteAsync returns true, else 404. Every action takes CancellationToken ct and passes it through.
Constraints: controller must not reference LibraryDbContext or SaveChanges; routes and JSON shapes unchanged. Show the complete controller.
Acceptance checks: GET /api/books gives 200 JSON array (empty gives 200 []); GET /api/books/999 gives 404; POST {"title":"Emma","authorId":1} gives 201 with new id; PUT/DELETE missing id gives 404, existing id gives 204.
```

### Step 5 · Fake repository tests prompt

On-screen prompt (shown and spoken verbatim):

```text
Write FakeBookRepository over a List of Book, implementing the full IBookRepository interface with CancellationTokens and bool results for update and delete. Then write two xUnit tests: an empty fake gives NotFoundResult, and a seeded book gives OkObjectResult containing its BookDto. Use no database and no mocking library.
```

Full copy-paste form:

```text
Context: BooksController depends only on IBookRepository: [PASTE INTERFACE]. xUnit test project. Book is (int Id, string Title, int AuthorId); BookDto is (int Id, string Title, int AuthorId).
Task (on-screen prompt, verbatim): Write FakeBookRepository over a List of Book, implementing the full IBookRepository interface with CancellationTokens and bool results for update and delete. Then write two xUnit tests: an empty fake gives NotFoundResult, and a seeded book gives OkObjectResult containing its BookDto. Use no database and no mocking library.
Details: FakeBookRepository implements all five methods over a public List<Book> Books, including CancellationToken parameters and bool update/delete semantics (false when missing; update copies Title and AuthorId). GetById returns ActionResult<BookDto>, so assert on result.Result: Assert.IsType<NotFoundResult>(result.Result); for the seeded case var ok = Assert.IsType<OkObjectResult>(result.Result); then Assert.Equal(new BookDto(1, "Emma", 1), dto) where dto comes from ok.Value.
Acceptance checks: both tests pass; swapping FakeBookRepository for EfBookRepository needs no controller change.
```

### On-screen prompt (verbatim, final scene)

```text
Add an author repository to my library API using the same five steps: interface, Entity Framework Core implementation, AddScoped registration, controller refactor, and a fake for tests. Reads must use AsNoTracking, the repository owns SaveChanges, and no IQueryable type may leave the interface. Explain each step before writing its code.
```

## Worked example
`GET /api/books/1` gives `200` + BookDto JSON · missing id gives `404` · empty list gives `200 []` (never 404) · POST {"title":"Emma","authorId":1} gives `201` · PUT/DELETE existing gives `204`, missing gives `404`.

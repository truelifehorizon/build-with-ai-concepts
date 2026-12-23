# EF Core Simple Queries: LINQ, Tracking & the SQL It Generates — Build with AI: Concepts (C12)

Playlist: **orm-efcore** · Branch: `orm-efcore/c12-ef-core-simple-queries-linq-tracking-the-sql-it`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

## Copy-paste AI prompts (full) with worked examples

### C12-P1 · On-screen prompt (exact) + worked example
```text
Write an EF Core query for available books by author 7, ordered by title.
Use AsNoTracking and ToListAsync. Show the C# and the SQL you expect,
and explain each line in plain language.
```
Expected generated query:
```csharp
var books = await db.Books
    .AsNoTracking()
    .Where(b => b.IsAvailable && b.AuthorId == 7)
    .OrderBy(b => b.Title)
    .ToListAsync();
```
Expected SQL (simplified): `SELECT Id, Title, AuthorId, IsAvailable FROM Books WHERE IsAvailable = 1 AND AuthorId = 7 ORDER BY Title`
Verify: WHERE has both filters, ORDER BY Title is in SQL, no matches returns an empty list (200 []), not 404.

### C12-P2 · One book or 404 (FirstOrDefaultAsync / FindAsync)
```text
Context: .NET, LibraryDbContext db with DbSet<Book> Books; Book has Id, Title,
AuthorId, IsAvailable. BookDto(int Id, string Title, bool IsAvailable).
Task: GET one book by id. Use FirstOrDefaultAsync, check for null and return
NotFound() (404), otherwise map to BookDto and return Ok(dto) (200).
Then show the FindAsync(id) version and explain when each is correct
(primary key + tracked cache vs any condition). Show the SQL you expect for
both, including the no-SQL case when FindAsync hits the tracker.
Acceptance: unknown id -> 404; known id -> 200 with the DTO; no entity leaked.
```
Worked example: `FirstOrDefaultAsync(b => b.Id == id)` -> `SELECT TOP(1) ... FROM Books WHERE Id = @__id_0`; null -> 404.

### C12-P3 · Ask, don't load (AnyAsync / CountAsync)
```text
Context: LibraryDbContext db; Loan has Id, BookId, BorrowedOn, ReturnedOn
(null while still out); Book has IsAvailable.
Task: (1) bool stillOut = whether a loan for bookId has ReturnedOn == null,
using AnyAsync. (2) int available = count of available books, using
CountAsync. Do not load lists. Show the expected SQL (EXISTS and COUNT(*))
and explain why ToListAsync().Count would be wrong at scale.
```

### C12-P4 · Add / update / remove with SaveChangesAsync
```text
Context: LibraryDbContext db; BookInputDto(string Title, int AuthorId).
Tasks, each async with await: create a Book from the input (IsAvailable =
true), Add it, SaveChangesAsync, and show book.Id is set afterwards;
update a title by loading with FindAsync, null-check -> NotFound(), setting
Title, SaveChangesAsync (no Update call — explain why); remove by loading,
null-check, Remove, SaveChangesAsync. Show the INSERT / UPDATE / DELETE SQL
you expect for each and what state the entity is in before and after save.
```

### C12-P5 · Entity states walkthrough (deep tracking)
```text
Explain first, no code yet: the five EF Core entity states — Added,
Unchanged, Modified, Deleted, Detached — for a Book in LibraryDbContext.
Then write a small async demo that prints db.Entry(book).State after each
step: new Book, Add, SaveChangesAsync, edit Title, SaveChangesAsync,
Remove, SaveChangesAsync. Predict each state before running, including
Remove on an Added (never-saved) book. Explain any surprise in plain language.
```
Expected sequence: Detached -> Added -> (save) Unchanged -> Modified -> (save) Unchanged -> Deleted -> (save) Detached.

### C12-P6 · Identity map + change tracker inspection
```text
Context: LibraryDbContext db, Book 42 exists.
Task: load it with FirstOrDefaultAsync(b => b.Id == 42), null-check, then
FindAsync(42). Prove with ReferenceEquals that both are the same instance
and explain the identity map (one tracked instance per key per DbContext,
no second SQL query). Then print every entry from
db.ChangeTracker.Entries<Book>() with Id and State. Finally explain what
changes with a second DbContext instance and with AsNoTracking.
```

### C12-P7 · Unit of work: borrow a book atomically
```text
Context: LibraryDbContext db; tracked Book book; Loan has BookId, BorrowedOn,
ReturnedOn. Task: borrow the book — set book.IsAvailable = false and Add a
new Loan { BookId = book.Id, BorrowedOn = DateTime.UtcNow } — then ONE
SaveChangesAsync. Explain: one transaction, UPDATE + INSERT together,
rollback on any failure, the int return value (state entries written), and
why saving after each line would break atomicity. Show the expected SQL.
```
Worked example: `int written = await db.SaveChangesAsync(); // written == 2`

### C12-P8 · Attach vs Update audit (whole-entity-modified pitfall)
```text
Review this detached-entity update for a Book (Id, Title, AuthorId,
IsAvailable, RowVersion): db.Books.Update(book); await db.SaveChangesAsync();
Explain which columns the UPDATE sets and how stale values can overwrite
newer data. Rewrite it two safer ways: (1) load tracked with FindAsync,
null-check, set only Title, save; (2) Attach(book) then set only Title,
save — and state which properties are marked Modified in each version.
Also warn me about: attaching a second instance with an already-tracked key
(InvalidOperationException) and attaching a row that does not exist
(0 rows updated -> save fails).
```

### C12-P9 · Concurrency token + 409 handling
```text
Context: .NET + EF Core + SQL Server, LibraryDbContext, Book entity.
Task: add a RowVersion byte[] concurrency token configured with
IsRowVersion() in OnModelCreating, show the migration-relevant model change,
and wrap SaveChangesAsync in try/catch (DbUpdateConcurrencyException)
returning Conflict(...) (409) with a reload-and-retry message. Explain the
UPDATE ... WHERE Id = @id AND RowVersion = @original shape, why the second
of two concurrent saves matches 0 rows, and why blind retry/overwrite is
wrong. Acceptance: simulate two contexts editing Book 42; first save wins,
second gets 409, no data silently lost.
```

### C12-P10 · Deferred execution + SQL logging check
```text
Context: LibraryDbContext db; string? search may be null.
Task: build var query = db.Books.Where(b => b.IsAvailable); add a
Title.Contains(search) Where only when search is not null; execute once with
OrderBy(b => b.Title).ToListAsync(). Explain deferred execution: where

## Worked example
`GET /api/books/1` → `200` + BookDto JSON · missing id → `404` · empty list → `200 []` (never 404).

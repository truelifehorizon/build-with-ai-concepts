# ORM & EF Core Basics: Objects to Tables — Build with AI: Concepts (C10)

Playlist: **orm-efcore** · Branch: `orm-efcore/c10-orm-ef-core-basics-objects-to-tables`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

## Copy-paste AI prompts (with worked examples)

### C10-P1 · Entities and DbContext for a library (build)

```text
Context: .NET with EF Core and SQL Server. Explain first, then wait for my
approval before coding. Design entities Author (Id, Name, list of Books),
Book (Id, Title, Isbn, AuthorId, Author navigation, list of Loans) and
Loan (Id, BookId, Book navigation, BorrowerName, BorrowedAt, nullable
ReturnedAt), plus LibraryDbContext with DbSet<Author> Authors,
DbSet<Book> Books and DbSet<Loan> Loans. State which properties become
primary keys and foreign keys by convention, and what delete behaviour
you propose for Author to Books and why. No connection string in code.
Acceptance checks: it compiles; keys and foreign keys match your
explanation; no secret appears in any file.
```

Worked example — request (the model you should end up reviewing):

```csharp
public class Book
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Isbn { get; set; } = string.Empty;
    public int AuthorId { get; set; }
    public Author Author { get; set; } = null!;
    public List<Loan> Loans { get; set; } = new();
}
```

SQL it implies (Books table, after configuration in the video):

```sql
CREATE TABLE [Books] (
    [Id] int NOT NULL IDENTITY,
    [Title] nvarchar(200) NOT NULL,
    [Isbn] nvarchar(max) NOT NULL,
    [AuthorId] int NOT NULL,
    CONSTRAINT [PK_Books] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Books_Authors_AuthorId] FOREIGN KEY ([AuthorId])
        REFERENCES [Authors] ([Id]) ON DELETE NO ACTION
);
CREATE UNIQUE INDEX [IX_Books_Isbn] ON [Books] ([Isbn]);
```

Result: `Id` is the identity primary key, `AuthorId` is the enforced
foreign key, `Title` is capped at 200 characters, `Isbn` is unique, and
`ON DELETE NO ACTION` proves Restrict — deleting an author who still has
books is refused by the database.

### C10-P2 · DbContext deep dive: scoped, identity map, change tracker (verify)

```text
Explain first, in plain language, using a LibraryDbContext with Books:
1) why DbContext lifetime is scoped (one per request) and why it must
never be a singleton or shared across threads; 2) what the identity map
guarantees when the same Book Id is loaded twice in one context; 3) what
the change tracker records, naming the entity states Added, Unchanged,
Modified, Deleted and Detached. Then give me a short code sample that
loads Book 1 twice with FindAsync, checks ReferenceEquals, changes its
Title, and prints db.Entry(book).State before SaveChangesAsync. Predict
the SQL SaveChangesAsync will send. Wait for my approval before changing
any of my code.
```

Worked example — request:

```csharp
var a = await db.Books.FindAsync(1);
var b = await db.Books.FindAsync(1);
Console.WriteLine(ReferenceEquals(a, b)); // True: identity map
a!.Title = "Dune (revised)";
Console.WriteLine(db.Entry(a).State);     // Modified
await db.SaveChangesAsync();
```

SQL sent by SaveChangesAsync (only the changed column):

```sql
UPDATE [Books] SET [Title] = @p0
WHERE [Id] = @p1;
-- @p0 = 'Dune (revised)', @p1 = 1
```

Result: the second `FindAsync(1)` is served by the identity map — same
tracked object, no second SELECT. The tracker marks the entity
`Modified`, and one UPDATE writes the change. A singleton context would
keep tracking every entity forever and is not thread-safe, which is why
scoped, one per request, is the rule.

### C10-P3 · Migration: add, script, review before applying (build/verify)

```text
Context: EF Core, LibraryDbContext with Authors, Books, Loans; Book.Title
max length 200, Book.Isbn unique, Author to Books delete behaviour
Restrict. Task: create the first migration named InitialCreate, then
generate its SQL script to initial.sql. Do NOT run database update.
Walk me through the script line by line: tables, identity primary keys,
foreign keys and their ON DELETE behaviour, and the unique index.
Flag anything that would drop data or cascade a delete. Wait for my
explicit approval before applying anything to any database.
Commands I expect: dotnet ef migrations add InitialCreate, then
dotnet ef migrations script -o initial.sql.
```

Worked example — request: the two commands above, in that order.

SQL you review in initial.sql (excerpt):

```sql
CREATE TABLE [Authors] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(max) NOT NULL,
    CONSTRAINT [PK_Authors] PRIMARY KEY ([Id])
);
-- Books and Loans follow, with FK_Books_Authors_AuthorId
-- ... ON DELETE NO ACTION, and CREATE UNIQUE INDEX [IX_Books_Isbn].
```

Result: nothing has touched the database yet. Only after you approve the
script do you run `dotnet ef database update`, which applies the
migration and records it in `__EFMigrationsHistory`. Never edit a
migration that has already been applied; add a new one instead.

### C10-P4 · Connection string with user-secrets (setup)

```text
Context: .NET, EF Core, SQL Server, LibraryDbContext. Show me how to
register the context in Program.cs reading a connection string named
LibraryDb from configuration, and how to store that string locally with
dotnet user-secrets so no secret is in source code or source control.
Explain what changes in production (environment variable or secret
store, same name). Do not invent or print a real password; use a
placeholder and tell me exactly where I paste my own value.
Acceptance check: searching the project finds no password.
```

Worked example — request:

```csharp
builder.Services.AddDbContext<LibraryDbContext>(o =>
    o.UseSqlServer(builder.Configuration
        .GetConnectionString("LibraryDb")));
```

```text
dotnet user-secrets init
dotnet user-secrets set "ConnectionStrings:LibraryDb" "<your local value>"
```

SQL: none by design — this step only tells EF Core where the database
is. Result: the app connects locally, the secret lives outside the
project folder, and production supplies the same `LibraryDb` name from
its own secret source. A real password pasted into appsettings is a
change to reject.

### C1

## Worked example
`GET /api/books/1` → `200` + BookDto JSON · missing id → `404` · empty list → `200 []` (never 404).

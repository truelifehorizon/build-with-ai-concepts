# SOLID L + I + D Explained: Liskov, Interface Segregation, Dependency Inversion — Build with AI: Concepts (SOLID 2)

Playlist: **solid-di** · Branch: `solid-di/solid2-solid-l-i-d-explained-liskov-interface-segregati`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

Canonical contract used in the video: `Book` / `BookDto` (Id, Title, AuthorId); `IBookRepository` has exactly five methods, each taking `CancellationToken ct = default` — `GetAllAsync` (read-only list ordered by Title), `GetByIdAsync(int id)` (Book or null), `AddAsync(Book)`, `UpdateAsync(Book)` and `DeleteAsync(int id)` returning `Task<bool>` where false means missing. No `SaveChangesAsync` on the interface: the repository owns saving internally. Reads use AsNoTracking. `IBookQueries` (the two reads) and `IBookCommands` (the three writes) split the same five methods by client need.

## Copy-paste AI prompts for your own project

### SOLID2-P1 · Contract test suite for two implementations (build + verify)
```text
Context: ASP.NET Core library API. IBookRepository has exactly five
methods, each taking CancellationToken ct = default:
GetAllAsync returning Task of IReadOnlyList of Book, ordered by Title;
GetByIdAsync(int id) returning Task of Book or null;
AddAsync(Book book); UpdateAsync(Book book) returning Task of bool;
DeleteAsync(int id) returning Task of bool. False means the book was
missing. There is no SaveChangesAsync on the interface: each
repository owns saving internally. Book has Id, Title, AuthorId.
Two implementations exist: EfBookRepository(LibraryDbContext), reading
with AsNoTracking, and FakeBookRepository over a List of Book.
Task: write one abstract xUnit contract test class,
BookRepositoryContractTests, with an abstract Create() returning
IBookRepository, plus two subclasses that create the EF Core version
(with a test LibraryDbContext) and the fake. Tests must cover:
missing id returns null; an added book can be fetched by id with the
same Title; updating or deleting a missing book returns false;
get all returns what was added, ordered by Title.
Explain first why the same suite must pass unchanged for both
implementations, and what a failure in only one of them means.
Wait for my approval, then code it.
Constraints: no test may branch on which implementation it is running;
no test may call SaveChangesAsync; assert on the contract (null and
false for missing), never on internals.
Acceptance checks: both subclasses pass all tests; deliberately
breaking the fake to return an empty Book instead of null makes
MissingId_ReturnsNull fail.
```

### SOLID2-P2 · Split a fat interface by client (design)
```text
Here is a fat interface and its clients: [PASTE INTERFACE + CLIENTS]
Task: split it into small, client-specific interfaces. Explain first,
as a table, which client calls which methods, then propose the split
so each client depends only on what it uses. Wait for my approval,
then show the new interfaces and the updated constructor signatures.
Constraints: keep method signatures unchanged, including
CancellationToken parameters and bool returns where false means
missing; name interfaces after the client need (for example
IBookQueries, IBookCommands, ILoanReminders), not after the
implementing class; do not create a one-method interface unless a
real client needs only that method — flag any such case instead of
silently creating it.
Acceptance checks: no client references a method it never calls;
every original method appears in exactly one new interface (or a
shared base you justify); test fakes implement only their client's
interface, with zero throwing stubs.
Worked example from the video: IBookService (GetAllAsync,
GetByIdAsync, BorrowAsync, SendReminderEmailsAsync, PrintLabelsAsync,
ExportReportAsync) splits so BooksController depends on IBookQueries
(GetAllAsync, GetByIdAsync), an admin controller on IBookCommands
(AddAsync, UpdateAsync, DeleteAsync), and the reminder job on
ILoanReminders (SendReminderEmailsAsync). IBookRepository combines
IBookQueries and IBookCommands: the same five canonical methods.
```

### SOLID2-P3 · Invert a dependency (build)
```text
Context: ASP.NET Core library API, EF Core, LibraryDbContext with
DbSet of Book named Books. Book has Id, Title, AuthorId. BookDto is a
Data Transfer Object with Id, Title, AuthorId. BooksController
currently creates or receives the concrete EfBookRepository (or
LibraryDbContext) directly: [PASTE CONTROLLER]
Task: invert the dependency. Explain first where the dependency
arrow points today and where it will point afterwards, then
introduce IBookRepository with exactly five methods, each taking
CancellationToken ct = default: GetAllAsync (read-only list ordered
by Title), GetByIdAsync(int id) (Book or null), AddAsync(Book),
UpdateAsync(Book) returning bool, DeleteAsync(int id) returning
bool, where false means missing. Make EfBookRepository implement it
with AsNoTracking reads ordered by Title, saving internally with
SaveChangesAsync inside the repository only. Inject IBookRepository
into BooksController and register it scoped in Program.cs.
Wait for my approval, then code it.
Constraints: no SaveChangesAsync on the interface and no
SaveChangesAsync call in the controller; the controller must contain
no reference to EfBookRepository, LibraryDbContext, or EF Core;
GetById(int id, CancellationToken ct) passes ct through, returns
404 when the book is null, and maps a found Book to BookDto with 200.
Acceptance checks: GET /api/books/7 returns 200 + BookDto JSON for
an existing book and 404 for a missing id; an empty list returns
200 with an empty array, never 404; swapping the registration to
FakeBookRepository requires no controller change.
```

### SOLID2-P4 · On-screen prompt: review for L / I / D violations (review)
```text
Review this interface and implementation for Liskov substitution,
interface segregation, and dependency inversion violations. List
each violation, quote the line that causes it, and suggest the
smallest fix. Check especially for methods that throw
NotSupportedException, missing books returned as empty objects
instead of null, update or delete pretending success instead of
returning false, and clients forced to depend on methods they
never call.
[PASTE YOUR INTERFACE + IMPLEMENTATION + ONE CALLER AFTER THIS]
Acceptance checks: every finding quotes a specific line and names
the principle it breaks; each suggested fix is the smallest change
that restores the contract; if a principle is not violated, say so
explicitly instead of inventing a finding. Verify each claim
against the contract before applying any fix.
Worked example from the video: ReadOnlyBookRepository overriding
DeleteAsync/AddAsync to throw NotSupportedException (Liskov — caller
holding the base type crashes instead of receiving true or false);
CachedBookRepository returning new Book() instead of null (Liskov —
404 becomes 200 with empty data); fat IBookService forcing four
throwing stubs on a catalogue fake (interface segregation);
new EfBookRepository(db) inside BooksController (dependency
inversion).
```

### SOLID2-P5 · Exercise: split + contract test (build + verify)
```text
Context: my project has this fat interface and these clients:
[PASTE INTERFACE + CLIENTS]. It also has a real implementation and
a test fake: [PASTE BOTH, OR SAY "no fake yet"].
Task: (1) list which clients call which methods and split the
interface so each client depends only on what it uses; (2) add one
contract test that runs unchanged against both the real and fake
implementation, covering the missing-item cases (null from
get-by-id, false from update and delete — never an empty object or
pretended success) and one happy path. Explain the split and the
test design first; wait for my approval; then code both.
Constraints: no throwing stubs remain in any fake; the contract
test must not branch on implementation type and must not call
SaveChangesAsync (the repository owns saving); an empty list result
is a successful empty list (200 with an empty array at the API),
never null and never 404 — 404 belongs to get-by-id only.
Acceptance checks: all clients compile against only the methods
they call; the contract test passes for both implementations;
breaking the fake's missing-item behaviour makes the test fail.
```

## Worked example
`GET /api/books/7` gives `200` + BookDto JSON · missing id gives `404` · empty list gives `200 []` (never 404) · update/delete of a missing book return `false`.

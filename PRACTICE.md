# Practice — Testing and Architecture in .NET (Concepts finale)

Branch: `dotnet/dotnet6-testing-architecture-in-net-xunit-webapplication`

- [ ] Predict first (P0), then run the prompt and compare with `practice/`
- [ ] Unit: GetById 42 gives 200 with Dune/AuthorId 7, GetById 99 gives 404, empty list 200 []; every call awaited, no `.Result`
- [ ] Fake implements all five IBookRepository methods with CancellationToken; update/delete return false when missing
- [ ] Integration: GET /api/books/42 gives 200 JSON, /99 gives 404, invalid POST gives automatic 400 (integration only, never a unit test)
- [ ] `public partial class Program { }` present; DbContext swapped for the test database; production data untouched
- [ ] SQLite: one shared open connection kept alive; say what happens if each test opens its own
- [ ] Anonymous GET is 200 in this app; state what changes (401 plus a token in the test) once authorization is added
- [ ] Architecture test red: reference LibraryDbContext from the controller, watch it fail; remove it, watch it pass green
- [ ] Build the same three tests (unit, integration, architecture) for a small API of your own

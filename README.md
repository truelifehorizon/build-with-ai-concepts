# EF Core Complex Queries: Include, Projection, GroupBy, Paging — Build with AI: Concepts (C13)

Playlist: **orm-efcore** · Branch: `orm-efcore/c13-ef-core-complex-queries-include-projection-group`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

## Copy-paste AI prompts for your own project

### C13-P1 · Project a book list DTO (build)
```text
Context: .NET with EF Core, library model Author/Book/Loan/Member,
DbContext named db with DbSets Authors, Books, Loans, Members.
Task: write a query returning BookListDto(Id, Title, AuthorName, LoanCount)
for every book, ordered by title then Id. Use projection with Select,
not Include. Explain first which columns the generated SQL should select
and why no Include is needed. Wait for my approval, then code it.
Acceptance checks: show me query.ToQueryString() output; it selects only
the four needed values, joins Authors, and counts Loans; exactly one SQL
statement runs.
```

### C13-P2 · Loans-per-author report with GroupBy (build)
```text
Context: EF Core, library model Author/Book/Loan/Member.
Task: report total loans and active loans (ReturnedAt is null) per author,
busiest first, including authors with zero loans. Explain first why
starting from Loans would hide zero-loan authors, and how starting from
Authors fixes it. Wait for approval, then code with GroupBy or projection
— justify your choice. Acceptance checks: an author with no books appears
with 0 and 0; totals match a hand count on the seed data; show the SQL.
```

### C13-P3 · Paged author summary (on-screen prompt, full form)
```text
Write an EF Core query for a library API that returns each author with
their book count and total loan count, ordered by loan count descending,
then author name, page two, with ten authors per page. Use projection,
not Include. Show the SQL it should generate, and explain how I can
verify only one query runs.
```

### C13-P4 · Hunt and fix N+1 (verify)
```text
Here is my EF Core code: [PASTE CODE]. Explain first how many SQL
statements it runs for 50 authors and where the N+1 pattern is. Then
rewrite it as one projected query (or one Include query if entities are
truly needed) and justify the choice. Acceptance checks: with query
logging on in development, exactly one statement runs; results are
identical to the original on the same data; show before/after SQL counts.
```

### C13-P5 · Split query and index review (verify)
```text
Context: EF Core query below includes Books and their Loans for authors.
[PASTE QUERY] Explain first how many joined rows one author with 10 books
loaned 10 times each produces, and whether AsSplitQuery helps here.
Then review my filters and sorts and propose indexes with HasIndex,
explaining the write/space trade-off of each. Wait for approval before
changing code or adding a migration. Acceptance checks: row counts and
timings measured on realistic data, both ways; execution plan shows seeks,
not scans, for the indexed pattern.
```


## Worked example
`GET /api/books/1` → `200` + BookDto JSON · missing id → `404` · empty list → `200 []` (never 404).

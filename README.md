# Mapping DTOs with AI: Manual, Library, Projection — Build with AI: Concepts

Playlist: **DTOs** · Branch: `dtos/dto2-mapping-dtos-with-ai-manual-library-projection`

Watch DTO 2, try the prompts below with your AI tool, compare with `practice/`, then verify.

Canonical contract: `Book` entity has Id, Title, AuthorId plus entity-only Price, CostPrice, InternalNotes, CreatedByUserId, Loans. `BookDto(Id, Title, AuthorId)` with static `From(Book)`. `CreateBookDto` / `UpdateBookDto` are separate, carry only Title (`[Required, StringLength(200)]`) and AuthorId (`[Range(1, int.MaxValue)]`), and have no Id. Controller route `api/books`, DTOs in/out, CancellationToken passed through, repository owns SaveChanges.

## Copy-paste AI prompts

Main prompt (shown and spoken in the video):

> Create BookDto, CreateBookDto and UpdateBookDto for my library API. BookDto has id, title and authorId. The input DTOs have only title and authorId, with validation. Map them explicitly in BooksController, pass the CancellationToken through, and prove that post saves the DTO values. No entity in any signature. Explain first, then code, then verify.

Projection prompt:

> Rewrite my book list query as an EF Core projection: db.Books.AsNoTracking().OrderBy(b => b.Title).Select(b => new BookDto(b.Id, b.Title, b.AuthorId)).ToListAsync(ct). Show the SQL shape it produces and confirm CostPrice is never selected. An empty list must return 200 with an empty array, never 404. Explain first, then code, then verify.

Angular prompt:

> Create Angular interfaces Book (id, title, authorId) and CreateBook (title, authorId), plus a BooksService using HttpClient with getBooks(): Observable of Book array, createBook(input: CreateBook): Observable of Book, and updateBook(id, input: CreateBook): Observable of void, all against /api/books. No entity fields like costPrice anywhere. Explain first, then code, then verify.

Audit prompt:

> Audit this DTO mapping code with four questions: is every DTO field used and saved, is anything extra copied, is there a null and 404 path, and does money stay server-side with Price and CostPrice never trusted from the client? Also check the CancellationToken is passed through every call. List each fault with the exact line, then fix it.

## Worked example

- `POST /api/books` with `{"title":"Dune","authorId":7}` gives `201`, a `Location: /api/books/42` header, and `{"id":42,"title":"Dune","authorId":7}`.
- `POST /api/books` with `costPrice: 0` in the JSON: ignored, CreateBookDto has no such field.
- `POST /api/books` with title missing gives `400` automatically.
- `GET /api/books/42` gives id, title, authorId only — no internal fields. Missing id gives `404`.
- `GET /api/books` on an empty library gives `200 []`, never 404.
- `PUT` / `DELETE` give `204` when saved/deleted, `404` when missing.

Manual versus library: start manual. AutoMapper 15+ is dual-licensed (RPL / commercial, community tier with conditions) — check the licence before adopting. Mapster is MIT. Mapperly is a source-generated option.

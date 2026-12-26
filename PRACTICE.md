# Practice — Mapping DTOs with AI: Manual, Library, Projection

Branch: `dtos/dto2-mapping-dtos-with-ai-manual-library-projection`

- [ ] Predict first: which fields should BookDto, CreateBookDto and UpdateBookDto each carry, and where is each value saved?
- [ ] Run the main prompt from README.md and compare with `practice/BooksController.cs`
- [ ] Confirm every DTO field is copied and saved (Title, AuthorId) — nothing accepted and ignored
- [ ] POST with `costPrice: 0` in the JSON and confirm it is ignored
- [ ] POST with title missing and confirm `400`
- [ ] GET book 42 and confirm only id, title, authorId come back — no price, costPrice or internalNotes
- [ ] Empty the library, GET the list, confirm `200 []` (never 404)
- [ ] PUT and DELETE a missing id and confirm `404`; existing id gives `204`
- [ ] Run the projection prompt and check only Id, Title, AuthorId are selected, ordered by Title
- [ ] Rename a DTO field to Headline in a convention-mapped copy, watch it arrive null, then add an explicit map plus a mapping test asserting Id, Title and AuthorId
- [ ] Compare your Angular service with `practice/books.service.ts`: send CreateBook, receive Book
- [ ] Audit with the four questions: used and saved? extra copied? null/404 path? money server-side? CancellationToken passed through?

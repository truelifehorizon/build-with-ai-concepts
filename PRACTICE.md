# Practice — DTOs: The Entity Never Leaves the API in C# — Build with AI: Concepts (DTO 1)

- [ ] Predict first: which proposed fields should the client never send, and why?
- [ ] Run the on-screen prompt (DTO1-P3) and compare with scenes 6 and 7 of the video
- [ ] Compare generated code with practice/ (BookDto out, CreateBookDto and UpdateBookDto in, no Id on input)
- [ ] Verify GET /api/books/42 gives 200 and exactly id, title, authorId in camelCase, with no costPrice, internalNotes or loans
- [ ] Verify a missing id gives 404 and an empty list gives 200 [] (never 404)
- [ ] Verify POST missing title gives an automatic 400 problem-details errors body before the action runs, and valid POST gives 201
- [ ] Verify POST with extra id, costPrice and createdByUserId fields cannot set them (nowhere to bind)
- [ ] Verify checkout bookId 42 quantity 2 at server-side Price 19.99 totals 39.98, quantity 0 gives 400, unknown bookId gives 400, tampered price is ignored

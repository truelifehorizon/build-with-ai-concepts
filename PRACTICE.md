# Practice — Build & Test a Controller with AI — One Endpoint at a Time (Controllers 3)

- [ ] Predict first using the on-screen Try this with AI prompt, then run it and compare
- [ ] Compare generated code with practice/ (canonical BookDto/CreateBookDto/UpdateBookDto, AuthorId everywhere)
- [ ] Verify GET /api/books/42 gives 200 with exactly id, title, authorId; GET /api/books/99 gives 404
- [ ] Verify empty list gives 200 [] (never 404)
- [ ] Verify valid POST gives 201 with a Location header that opens the new book
- [ ] Verify POST missing title gives automatic 400 naming Title, action never runs, nothing saved; no manual ModelState check in code
- [ ] Verify PUT gives 204 then 404 for a missing id; DELETE gives 204, DELETE again gives 404
- [ ] Verify CancellationToken is passed from every action to the repository, and the controller never calls SaveChanges
- [ ] Run the fake-repository tests (200/404/201/204/empty) and the WebApplicationFactory integration test proving automatic 400

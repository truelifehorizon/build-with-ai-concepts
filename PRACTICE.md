# Practice — DI Deep Dive: Descriptors, Disposal, Keyed Services — Build with AI: Concepts

- [ ] Predict first using the on-screen Try this with AI prompt (P0), then run it and compare
- [ ] Compare generated code with practice/ (canonical BookDto/CreateBookDto/UpdateBookDto, AuthorId everywhere, CancellationToken on every repository method)
- [ ] List every registration as a descriptor: service type, build recipe, lifetime
- [ ] Register IBookRepository twice and verify: single resolution gets the last one, IEnumerable gets both in order
- [ ] Resolve a disposable transient in a loop inside one scope and confirm disposal happens when the scope ends, not per use
- [ ] Verify a missing registration fails at build with ValidateOnBuild, and only at first activation without it
- [ ] Verify resolving a scoped service from the root provider throws with ValidateScopes on
- [ ] Confirm no IServiceProvider remains in any controller; resolving happens only at the edges
- [ ] Verify the keyed CSV service exports CSV, the factory returns JSON for "json", and an unknown key throws
- [ ] Verify GET /api/books/7 gives 200 with BookDto and a missing book gives 404; empty list gives 200 []

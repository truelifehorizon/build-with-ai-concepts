# Practice — RxJS Observables and Subjects: Values Over Time — Build with AI: Concepts (RxJS 1)

Branch: `rxjs/rxjs1-observables-subjects-build-with-ai-concepts`

- [ ] Predict first: write down what a new subscriber receives from a BehaviorSubject at 'dune', then 'hobbit', then 'emma' after it arrives — and how a plain Subject differs — before running the on-screen prompt
- [ ] Run the predict-first prompt (RxJS1-P0 in README.md) and compare the order line by line
- [ ] Compare generated code with `practice/` (`book.dto.ts`, `books.service.ts`, `book-search.service.ts`, `books-page.ts`, `observable-examples.ts`)
- [ ] Verify the contract: BookDto is exactly `id` / `title` / `authorId`; create/update carry `title` + `authorId`, no `id`
- [ ] Verify behaviour in DevTools Network: creating `books$` sends nothing, one subscribe sends one `GET /api/books`, two subscribes send two
- [ ] Verify states: empty list shows "No books yet." with no Retry (200 [] success, never 404); a failed load shows Retry and loading clears via `finalize`
- [ ] Audit with RxJS1-P4: duplicate cold subscribes, loading on error, unended subscriptions, public subjects, plain Subject for current state, invented fields

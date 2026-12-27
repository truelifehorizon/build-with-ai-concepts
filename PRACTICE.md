# Practice — RxJS Operators & the Search Pattern — Build with AI: Concepts (RxJS 2)

Branch: `rxjs/rxjs2-operators-the-search-pattern-build-with-ai-conce`

- [ ] Predict first: write down how many requests `d`, `du`, `dune` 50 ms apart send with `debounceTime(300)`, and for which term, before running the on-screen prompt
- [ ] Run the predict-first prompt (RxJS2-P0 in README.md) and compare each operator with your prediction
- [ ] Compare generated code with `practice/` (`book.dto.ts`, `book-search.ts`, `BooksController.cs`)
- [ ] Verify the contract: BookDto is exactly `id` / `title` / `authorId`; create/update carry `title` (required, max 200) + `authorId` (>= 1), no `id`
- [ ] Verify the blank rule: blank term loads the full catalogue; no matches is `200 []` with a friendly message and no Retry; only a real failure shows error + Retry
- [ ] Verify cancellation in DevTools: the slow `du` request shows cancelled, one live `dune` request remains
- [ ] Audit with RxJS2-P4: debounce present, trim/debounce/distinct order, `switchMap` not `mergeMap`, `catchError` inside, no nested subscribe, `takeUntilDestroyed` on any manual subscription

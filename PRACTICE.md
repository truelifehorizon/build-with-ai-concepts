# Practice — Signals, Errors & Cleanup — Build with AI: Concepts (RxJS 3)

Branch: `rxjs/rxjs3-signals-errors-cleanup-build-with-ai-concepts`

- [ ] Predict first: write down what a new search term does when `catchError` sits outside `switchMap` and the first request returned 500, before running the on-screen prompt
- [ ] Run the predict-first prompt (RxJS3-P0 in README.md) and compare the moved `catchError` line by line
- [ ] Compare generated code with `practice/` (`book.dto.ts`, `books.service.ts`, `books-page.ts`, `book-detail.ts`, `books.spec.ts`)
- [ ] Verify the contract: BookDto is exactly `id` / `title` / `authorId`; create/update carry `title` + `authorId`, no `id`
- [ ] Verify behaviour: 500 then a new term still searches; `200 []` shows "No books yet." with no error; list failure shows error + Retry; detail `404` shows "Book not found." with no Retry and one request; loading is false after success and failure
- [ ] Audit with RxJS3-P4: every subscription has an ending, no blind POST retry, no `requireSync` on HTTP, `finalize` clears loading

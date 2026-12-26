# Practice — Angular Components & Templates: Inputs Down, Outputs Up — Build with AI: Concepts (Angular 1)

Branch: `angular/angular1-angular-components-templates-inputs-down-output`

- [ ] Predict first: write down the BookCard input type and output type before running the on-screen prompt
- [ ] Run the predict-first prompt (Angular1-P0 in README.md) and compare bindings line by line
- [ ] Compare generated code with `practice/` (`book.dto.ts`, `book-card.ts`, `book-list.ts`, `books-page.ts`)
- [ ] Verify the contract: BookDto is exactly `id` / `title` / `authorId`; create/update carry `title` + `authorId`, no `id`
- [ ] Verify behaviour: selecting a card badges only that card; an empty `books` array shows "No books yet." (200 [] success, never 404)
- [ ] Audit with Angular1-P4: no input mutation, `track book.id`, imports complete, `@if`/`@for` only, no in-place mutation under OnPush

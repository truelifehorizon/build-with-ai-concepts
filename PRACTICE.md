# Practice — Angular Signal Forms & Validation: Touched Errors and Server 400s — Build with AI: Concepts (Angular 5)

Branch: `angular/angular5-angular-signal-forms-validation-touched-errors`

- [ ] Predict first (Angular5-P0), then run the prompt and compare
- [ ] Build the model signal + form() schema: title required/max 200, authorId number|null, required/min 1, no id in Create/UpdateBookDto
- [ ] Bind [formField] inputs; verify no errors on first paint, touched empty title shows its message, untouched authorId stays quiet
- [ ] Submit invalid: no request in DevTools; submit valid: button disabled while submitting(), payload is exactly title + authorId
- [ ] Verify create outcomes: 201 resets after success; 400 Title/AuthorId errors map under their fields with input kept; network failure keeps input and retry submit works
- [ ] Verify update outcomes: PUT /api/books/42 with no id in body gives 204 saved; 404 shows gone, saving disabled, no retry
- [ ] Compare your code with practice/book-form.component.ts and practice/books.service.ts
- [ ] Audit with Angular5-P5; confirm server validation still exists (client checks are user experience, not authority)

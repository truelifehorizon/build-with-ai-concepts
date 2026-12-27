# Practice — Validation and the Options Pattern in .NET

Branch: `dotnet/dotnet5-validation-the-options-pattern`

- [ ] Predict first (P0), then run the prompt and compare with `practice/`
- [ ] POST `{ "title": "", "authorId": 0 }`: automatic 400, errors keyed Title and AuthorId, action and database never run
- [ ] POST a 201-character title: 400 naming Title; POST Dune with authorId 7: 201 with BookDto
- [ ] Confirm no manual ModelState check exists in the action, and say why it would be dead code
- [ ] FluentValidation alternative: authorId 999 gives 400 "Author 999 does not exist." in the same shape; authorId 0 gives only the range message
- [ ] Confirm rules live in one system only per DTO (annotations OR FluentValidation, never both)
- [ ] Set Library PageSize to 500: host refuses to start naming PageSize; override with `Library__PageSize=50` and it starts
- [ ] Point at where PageSize is consumed (GetAll paging via IOptionsSnapshot); empty list is still 200 []

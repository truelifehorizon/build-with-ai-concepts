# Practice — Error Handling and Logging in .NET: Problem Details, ILogger — Build with AI: Concepts

- [ ] Predict first using the on-screen Try this with AI prompt (P0), then run it and compare
- [ ] Compare generated code with practice/ (canonical BookDto/CreateBookDto/UpdateBookDto, AuthorId everywhere, CancellationToken on every repository method)
- [ ] Verify GET /api/books/999 gives 404 application/problem+json with type, title, status, detail, instance and traceId, matching the Problem call in code
- [ ] Verify invalid POST gives automatic 400 with an errors object naming Title and AuthorId, and nothing is saved
- [ ] Force an exception in Development only: generic 500 outside with traceId, one Error log with the full exception inside, no stack trace in the body
- [ ] Confirm pipeline order: correlation first, UseExceptionHandler early, UseStatusCodePages, MapControllers last
- [ ] Search the logs by BookId = 999, then by the traceId quoted from a 500 body, and reassemble the whole request
- [ ] Verify a hostile oversized X-Correlation-Id header is replaced, not stored or logged verbatim
- [ ] Grep the logs and code: no password, token, Authorization header, connection string, request body, email or home address is ever logged
- [ ] Verify /health gives 200 with no dependency check and 503 when a real dependency check fails

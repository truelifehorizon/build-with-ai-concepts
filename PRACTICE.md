# Practice — Dependency Injection in Practice: Lifetimes + the Captive Dependency Trap — Build with AI: Concepts (SOLID 3)

Branch: `solid-di/solid3-dependency-injection-in-practice-lifetimes-the-c`

- [ ] Predict first: which lifetime for the repository and LibraryDbContext, and why? Then run the on-screen prompt (SOLID3-P1)
- [ ] Compare generated code with practice/ (BooksController.cs, Program.cs, BookReportService.cs, books.service.ts, books.component.ts, app.config.ts)
- [ ] Remove the IBookRepository registration: confirm the app can start and the "Unable to resolve service" error throws on the first request; restore it
- [ ] Create a captive dependency (singleton BookReportService injecting scoped IBookRepository): read the scope-validation error, fix it both ways (scoped consumer; IServiceScopeFactory)
- [ ] Verify statuses: found book 200 + BookDto, missing book 404, empty list 200 [] (never 404)
- [ ] Angular: remove provideHttpClient() and read the missing-provider error; restore it. Try component providers and explain the instance difference

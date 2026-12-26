# Practice — Angular Architecture & Testing (Angular 6)

Branch: `angular/angular6-angular-architecture-testing-feature-folders-sm`

- [ ] Predict first (Angular6-P0), then run the prompt
- [ ] Compare generated code with `practice/` — canonical BookDto id/title/authorId only
- [ ] Verify the four lanes: list 200 renders Dune + Emma; list 200 empty shows
      "No books yet." with no Retry; list error shows "Could not load books." + Retry
      and Retry reloads; detail 404 shows "Book not found." with NO Retry
- [ ] Card test: input renders, click emits the same BookDto (no service, no router)
- [ ] Page test: fake BooksApi only — if the fake is hard to write, the page does too much
- [ ] Service test: provideHttpClient + provideHttpClientTesting, expectOne, method and
      body asserted, flush 200/201/500, afterEach verify — no real server
- [ ] Guard test: signed out gives UrlTree /login, signed in gives true
- [ ] E2E smoke: Playwright with labelled page.route mock; keep one unmocked staging smoke
- [ ] Coverage check: name one behaviour your assertions prove that coverage alone would not

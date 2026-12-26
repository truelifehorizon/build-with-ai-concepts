# Practice — Angular Services, Dependency Injection & HTTP Interceptors (Angular 4)

Branch: `angular/angular4-angular-services-dependency-injection-http-inte` · Generic library API `/api/books` · Angular 22 standalone, zoneless, Signals, OnPush.
Canonical DTOs (camelCase): BookDto = id, title, authorId; CreateBookDto / UpdateBookDto = title, authorId, no id.
Placeholder token only — real MSAL sign-in is owned by the Securing APIs playlist; DI theory by the SOLID playlist.

- [ ] Predict first (Angular4-P0 in README.md), then run the prompt and compare
- [ ] Count instances: two book lists, one root BooksService, two BookDraftService drafts
- [ ] Trace the chain: request out auth, error, network; 401 back error first
- [ ] Compare generated code with `practice/` file by file (service, interceptors, app.config)
- [ ] Verify in the DevTools Network tab: Authorization header on /api/books, absent on third-party URLs and when signed out (never share a real token)
- [ ] Verify outcomes separately: empty list 200 [] with empty message; detail 404 not-found with no Retry; list error with Retry that reloads
- [ ] Verify 401 goes to /login once with returnUrl and never loops; 403 shows not-allowed and never goes to login
- [ ] Check inject() appears only in fields/constructors, never in click handlers
- [ ] Check no component hard-codes a URL or the API base URL token value

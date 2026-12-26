# Practice — Secure Your API with Entra ID: [Authorize], Scopes and Policies — Concepts (Security 3)

- [ ] Predict first using the on-screen Try this with AI prompt, then run it and compare with the sequence lanes
- [ ] In your own tenant, create both registrations yourself; receipt: Expose an API lists api://library plus books.read and books.write, and the SPA API permissions list shows both delegated scopes with consent status
- [ ] Confirm placeholders only in shared code and prompts: no real tenant/client IDs, secrets or tokens; neither registration has a client secret
- [ ] Compare generated code with practice/ (Program.cs policies plus fallback, canonical secured BooksController, AuthorId everywhere)
- [ ] Verify GET /api/books with books.read gives 200 (empty list 200 [], never 404); missing book gives 404
- [ ] Verify POST with no token gives 401 with WWW-Authenticate Bearer, and Create never runs
- [ ] Verify POST with books.read only gives 403, nothing inserted, Angular shows access denied without looping to sign-in
- [ ] Verify POST with books.write gives 201; Angular 401 path signs in once and retries once
- [ ] Verify fake-auth integration tests pass with no real tenant, each user given only the claim tested

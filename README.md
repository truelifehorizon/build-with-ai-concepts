# Secure Your API with Entra ID: [Authorize], Scopes and Policies — Concepts (Security 3)

Playlist: **securing-apis** · Branch: `securing-apis/security3-secure-your-api-with-entra-id-authorize`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

Standalone library API (`/api/books`). Two Entra app registrations you create yourself in your own tenant: the API exposes `api://library` with delegated scopes `books.read` and `books.write`; the Angular SPA (Single-Page Application) requests tokens for that audience. Placeholders only (`<TENANT_ID>`, `<API_CLIENT_ID>`, `<SPA_CLIENT_ID>` replaced locally); no client secret for either registration, no real IDs, secrets or tokens anywhere shared. Canonical contract: Book/BookDto carry Id, Title, AuthorId; separate CreateBookDto/UpdateBookDto (no Id); IBookRepository with CancellationToken everywhere, `Task<bool>` update/delete (false means missing), repository owns SaveChanges. GETs need the BooksRead policy, writes BooksWrite, fallback policy requires an authenticated user. 401 means sign in again once and retry once; 403 means access denied, never loop. Next: Security 4, Angular Sign-In with MSAL (Microsoft Authentication Library).

## Copy-paste AI prompts for your own project
## SEC3 — Secure the API with Entra ID

### SEC3-P1 · Registration checklist with receipts (setup)

```text
Context: I am securing a library API at /api/books with Microsoft Entra ID.
I will click everything myself in my own tenant. Use only the placeholders
[TENANT_ID], [API_CLIENT_ID] and [SPA_CLIENT_ID]; never ask me for real IDs,
secrets or tokens, and invent none.
Task: give me a tick-off checklist with a verification receipt per step:
1) API registration "library-api": Expose an API, Application ID URI
   api://library, delegated scopes books.read and books.write. Explain
   delegated versus application permission and who can consent.
2) SPA registration "library-spa": single-page application platform,
   redirect URI http://localhost:4200 for local development, API
   permissions delegated api://library/books.read and
   api://library/books.write, and when admin consent is required.
3) Explain why the registrations are separate (who requests the token,
   who is the audience) and why neither needs a client secret.
Acceptance: each step ends with what I should see on screen, the exact
placeholder values to copy into local configuration, and a warning list
of values I must never share or commit.
```

### SEC3-P2 · Program.cs token validation and policies (build)

```text
Context: ASP.NET Core library API, route api/books, canonical Book/BookDto
(Id, Title, AuthorId), CreateBookDto/UpdateBookDto with no Id, and
IBookRepository with CancellationToken everywhere and Task<bool>
Update/Delete. Entra registrations from SEC3-P1 already exist in my tenant;
use placeholders [TENANT_ID] and [API_CLIENT_ID] only, no client secret.
Task: show (1) the Microsoft.Identity.Web package, (2) the AzureAd
appsettings section with Instance https://login.microsoftonline.com/,
TenantId, ClientId and Audience api://library, (3) Program.cs with
AddAuthentication using the JWT bearer scheme plus
AddMicrosoftIdentityWebApi reading the AzureAd section, (4) policies
BooksRead requiring scope books.read and BooksWrite requiring
books.write via RequireScope, plus a fallback policy requiring an
authenticated user, and (5) middleware order UseHttpsRedirection,
UseAuthentication, UseAuthorization, MapControllers, explaining each in
one line. Explain first what signature, issuer, audience and expiry
validation each prove, then wait for my approval before coding.
Acceptance: app starts; an endpoint with no Authorize attribute still
requires authentication (fallback); invalid or wrong-audience tokens
are rejected with 401.
```

### SEC3-P3 · Protect BooksController (build)

```text
Context: BooksController at [Route("api/books")] with IBookRepository
constructor-injected into a private readonly field, policies BooksRead
and BooksWrite from SEC3-P2, canonical DTOs and repository as described
there. CancellationToken in every action, passed through; the controller
never calls SaveChanges; no entity type in any signature.
Task: add [Authorize(Policy = "BooksRead")] to GET list and GET by id
(empty list is 200 with [], missing book is 404), and
[Authorize(Policy = "BooksWrite")] to POST (CreateBookDto in, map to
Book, AddAsync, CreatedAtAction 201), PUT by id (UpdateBookDto in,
Task<bool> false means 404, else 204) and DELETE by id (false means
404, else 204). Explain why plain [Authorize] alone would not check
any scope, then wait for approval before coding.
Acceptance receipts (curl, token in an environment variable, never
pasted): GET with books.read gives 200; POST no token gives 401 with a
WWW-Authenticate Bearer challenge; POST books.read only gives 403;
POST books.write gives 201.
```

### SEC3-P4 · Fake-auth integration tests and 401/403 debugging (verify/debug)

```text
Context: secured BooksController from SEC3-P3. Do not ask me to paste a
real token, secret, tenant ID or client ID; describe claims by name
(scp, roles, aud, exp) with placeholder values only.
Task: (1) show an integration-test fake authentication handler that
builds a user from chosen claims (scp books.read, scp books.write, or
anonymous), replacing the default scheme in the test factory, with
assertions GET read 200, POST read-only 403, POST write 201, POST
anonymous 401; each user gets only the claim being tested. (2) Give a
debugging decision tree: 401 with a token (check expiry, issuer,
audience api://library), 403 with a valid token (check scp contains
books.write, policy name spelling, middleware order), sign-in errors
AADSTS50011, AADSTS65001 and AADSTS700016 explained generically, and
Angular handling (401 sign in once and retry once; 403 access denied,
never loop).
Acceptance: tests pass with no real tenant, plus one manual smoke test
checklist for my own tenant with placeholders replaced locally.
```

### SEC3-P5 · Predict 401 vs 403 (on-screen prompt, verbatim)

```text
Predict first: a valid token has scp books.read and aud api://library. I send POST /api/books with title Dune and authorId 7. 1) 200, 401, 403, or 201? 2) Does the Create action run? 3) What should Angular show, and should it retry sign-in? Explain step by step.
```

## Worked example
GET /api/books with a books.read token gives 200. POST with no token gives 401 with a WWW-Authenticate Bearer challenge. POST with books.read only gives 403 and Create never runs. POST with books.write gives 201. Empty list is 200 with [], never 404; missing book is 404.

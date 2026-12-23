# Secure Your API with Entra ID: [Authorize], Scopes & Policies (401 vs 403)

Playlist: **securing-apis** · Branch: `securing-apis/security3-secure-your-api-with-entra-id-authorize`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

## Five full AI prompts

Use them one at a time, in order. Review and test after each step. Placeholders only — if the AI invents a tenant ID, client ID, secret, or token, stop and replace it.

### Prompt 1 — Registrations checklist guide

```text
Guide me step by step to create two Microsoft Entra ID app registrations
in my own tenant for a library API. I will click everything myself;
do not ask me for any real IDs, secrets, or tokens, and use only the
placeholders <TENANT_ID>, <API_CLIENT_ID>, and <SPA_CLIENT_ID>.

1) API registration: Expose an API, Application ID URI
   api://<API_CLIENT_ID>, delegated scopes books.read and books.write.
   Explain who can consent and what each scope allows.
2) SPA registration: single-page application platform, redirect URI
   http://localhost:4200 (example), delegated API permissions
   books.read and books.write. No client secret — explain why a
   browser app must not have one, and where PKCE fits.
3) Explain why the registrations are separate: who requests the
   token, and who is the token's audience?

Acceptance: a checklist I can tick off, the exact values to copy into
my local configuration (as placeholders), and a warning list of
values I must never share or commit.
```

### Prompt 2 — Program.cs setup

```text
Add Microsoft Entra ID token validation to my ASP.NET Core library API
(/api/books) using the Microsoft.Identity.Web package. Use only the
placeholders <TENANT_ID> and <API_CLIENT_ID>; invent no real values
and add no client secret.

Show: (1) the NuGet package to install, (2) the AzureAd section for
appsettings.json with Instance https://login.microsoftonline.com/,
TenantId, ClientId, and Audience api://<API_CLIENT_ID>, and
(3) Program.cs with AddAuthentication using the JwtBearer scheme and
AddMicrosoftIdentityWebApi reading the AzureAd section.

Keep the middleware order exactly: UseHttpsRedirection,
UseAuthentication, UseAuthorization, MapControllers — and explain in
one line each what authentication and authorization do. Fail closed:
an invalid, expired, or wrong-audience token must be rejected.

Acceptance: the app starts, GET /api/books still works, and a POST
with no token returns 401 once writes are protected (next prompts).
```

### Prompt 3 — Scope policies

```text
Add two authorization policies to my ASP.NET Core API, replacing the
plain AddAuthorization() call. Policy BooksRead must require the
delegated scope books.read, and BooksWrite must require books.write,
using RequireScope from Microsoft.Identity.Web. Use placeholders only;
no real tenant or client IDs.

Explain: where delegated scopes appear in the access token (the scp
claim, space-separated), what happens when the scope is missing
(fail closed, action never runs, 403 for a valid token), and why
naming policies keeps scope strings in one place.

Acceptance: show the complete AddAuthorization code, one example of
applying each policy with [Authorize(Policy = "...")], and confirm
that [Authorize] alone would NOT check any scope.
```

### Prompt 4 — Controller protection

```text
Protect my BooksController (route api/books, injected
IBookRepository, BookDto.From mapping, BookInputDto with Title and
Author) so reads are public and writes are protected. Placeholders
only; no secrets.

Requirements: GET list is [AllowAnonymous] and returns 200 with DTOs.
POST, PUT {id:int}, and DELETE {id:int} each carry
[Authorize(Policy = "BooksWrite")]. POST maps BookInputDto into the
repository call and returns 201 Created with BookDto.From(created).
PUT returns 404 when the book is missing, otherwise 200 with the
DTO. DELETE returns 204 on success and 404 when missing. Do not
return entities; DTOs only.

Acceptance: show the complete controller, then list the expected
status for: GET no token, POST no token, POST books.read token,
POST books.write token.
```

### Prompt 5 — Debug 401 vs 403

```text
Help me debug Entra ID responses from my library API. Do not ask me
to paste a real token, secret, tenant ID, or client ID; I will
describe claims by name only (aud, iss, scp, exp) with placeholder
values.

Walk me through this decision tree and tell me what to check at each
step: (1) 401 with no token — expected? (2) 401 with a token —
check expiry, issuer (my tenant), and audience
(api://<API_CLIENT_ID>). (3) 403 with a valid token — check the scp
claim contains books.write, the policy name matches exactly, and
UseAuthentication runs before UseAuthorization. (4) Frontend
behaviour: sign in once and retry on 401; show no-access and never
loop on 403.

Acceptance: a checklist I can run with curl — GET no token = 200,
POST no token = 401, POST books.read token = 403, POST books.write
token = 201 — plus the most likely cause for each wrong result.
```


## Worked example
`GET /api/books/1` → `200` + BookDto JSON · missing id → `404` · empty list → `200 []` (never 404).

# Program.cs Explained — Builder, Middleware Order & Configuration (Concepts: DotNet2)

Playlist: **dotnet** · Branch: `dotnet/dotnet2-program-cs-explained`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

## Copy-paste AI prompts

### DotNet2-P1 · Explain my Program.cs in two phases
```text
Explain this Program.cs for a library API (GET /api/books) to a beginner.
I will paste it with placeholders only — if you see anything that looks like
a real secret, stop and tell me to remove and rotate it. Split your answer
into: 1) builder phase — every builder.Services registration and what it
adds; 2) app phase — every app.Use call in order and what happens to a
request at each step; 3) where MapControllers and Run sit. Flag anything
registered but never used in the pipeline, or used but never registered.
Do not rewrite code until I approve.
```
Acceptance checks: builder and app phases are separated at builder.Build(); every Use call is explained in written order; registered-but-unused (e.g. AddCors without UseCors) is flagged; placeholders only, no real secret repeated back.

### DotNet2-P2 · Predict the middleware order bug
```text
Predict first, then explain. In Program.cs for my library API,
UseAuthorization() comes before UseAuthentication(), and AddCors() is
registered but UseCors() is missing. GET /api/books needs a signed-in user
and CORS. 1) What fails, and why? 2) Rewrite the app phase in the correct
order: exception handler, HTTPS redirection, CORS, authentication,
authorization, MapControllers. 3) Where should the database connection
string live in Development and in Production? Explain step by step,
placeholders only, no real secrets.
```
Acceptance checks: authorization-before-authentication is named as checking an unidentified user; missing UseCors is named as no CORS headers/preflight failure; rewritten order matches exception → HTTPS → CORS → authentication → authorization → endpoints; user secrets for Development, environment variables/secret store for Production.

### DotNet2-P3 · Layer my configuration
```text
Design configuration for a library API with these settings: Library:PageSize
(non-secret), ConnectionStrings:LibraryDb (contains a password), and a
third-party API key. Show exactly what goes in appsettings.json (placeholders
only, e.g. "<SECRET>"), what goes in appsettings.Development.json and
appsettings.Production.json, the dotnet user-secrets commands for
Development, and the environment variable names for Production (remember
__ replaces :). Explain which source wins when the same key exists in
appsettings.json and as an environment variable. Never ask me for a real
secret value.
```
Acceptance checks: no real secret in any committed file; user-secrets commands use the full key ConnectionStrings:LibraryDb; environment variable is ConnectionStrings__LibraryDb; later source (environment variable) is stated to override appsettings.json.

### DotNet2-P4 · Debug "works locally, fails in Production"
```text
Help me debug an ASP.NET Core library API that works locally but fails in
Production with a missing connection string. Placeholders only — do not ask
for real values. Walk me through, one check at a time: ASPNETCORE_ENVIRONMENT
value (and the Production default when unset); which appsettings file that
selects; why user secrets and launchSettings.json do not apply in
Production; whether ConnectionStrings__LibraryDb is set as an environment
variable; and how to fail fast at startup when a required value is missing.
Wait for my answer after each check.
```
Acceptance checks: unset environment = Production is covered; user secrets/launchSettings are identified as local-only; double-underscore environment variable name is exact; a startup validation step is proposed instead of failing on first request.

### DotNet2-P5 · Quiz me: order, layers, secrets
```text
Quiz me on Program.cs, middleware and configuration, one question at a
time, and wait for my answer before revealing the correct one. Use a
library API, GET /api/books, placeholders only. Cover: builder phase vs app
phase; why authentication comes before authorization; AddCors without
UseCors; request-in/response-out middleware order; the five configuration
sources in override order; Library:PageSize vs Library__PageSize;
Development vs Production settings; and where a secret lives in each
environment. Score me at the end and re-ask anything I missed.
```
Acceptance checks: questions arrive one at a time; predictions asked before answers; all five config sources in correct override order; final score plus re-ask of missed questions; no real secrets requested.


## Worked example
`GET /api/books/1` → `200` + BookDto JSON · missing id → `404` · empty list → `200 []` (never 404).

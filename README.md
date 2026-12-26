# OAuth 2.0 & OIDC with PKCE — Never Collect Passwords (Concepts: Security1)

Playlist: **securing-apis** · Branch: `securing-apis/security1-oauth-2-0-oidc-with-pkce`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

Placeholders only: tenant `[TENANT_ID]`, client `[CLIENT_ID]`, API `[API_ID]`, redirect `[REDIRECT_URI]`. No real registrations, no real secrets, never a client secret in the browser app. OAuth 2.0 (Open Authorization) grants access; OIDC (OpenID Connect) proves identity; PKCE (Proof Key for Code Exchange) protects the authorization code with S256. ID token for the app (audience = client), access token for the API (audience = `api://[API_ID]`, delegated scopes in the `scp` claim). Missing/invalid token gives 401; valid token without the needed scope gives 403.

## Copy-paste AI prompts

### Security1-P0 · Predict first (the on-screen prompt)
```text
Predict first: my Angular app sends the ID token to GET /api/books and gets 401, but the access token gets 200. 1) Why does the API reject the ID token? 2) Which token proves who signed in, and which proves permission to call the API? 3) What should I change? Explain step by step, placeholders only, no real secrets.
```
Acceptance checks: the answer names audience (aud) as the reason: ID token aud is the client, access token aud is the API; identity token stays in the app, only the access token is sent; placeholders only, no real secrets.

### Security1-P1 · Design the sign-in flow before coding
```text
Explain first, no code yet. Design sign-in for an Angular single-page app calling a library API at GET /api/books, using an identity provider such as Microsoft Entra. Use placeholders only: tenant [TENANT_ID], client [CLIENT_ID], API [API_ID], redirect [REDIRECT_URI]. Never ask me for a real secret, and never put a client secret in the browser app. Specify: the four actors; authorization code flow with PKCE (S256); scopes openid, profile and api://[API_ID]/books.read; which token the app reads for identity and which token it sends to the API; and what happens when the user cancels. Wait for my approval before any code.
```
Acceptance checks: OAuth 2.0 named as authorization and OIDC as the identity layer; ID token stays in the app, only the access token goes to the API; no password form in the app; no client secret anywhere; placeholders only.

### Security1-P2 · Explain PKCE with a worked trace
```text
Explain PKCE step by step for a beginner, using a library app and placeholders only ([CLIENT_ID], [REDIRECT_URI]). Trace one sign-in: how the app creates code_verifier, derives code_challenge with S256, what is sent on the redirect, what comes back as the code, and what the app posts to the token endpoint (grant_type=authorization_code, code, code_verifier, redirect_uri, client_id). Then show the attack it stops: an attacker steals the code but not the verifier, so why does the exchange fail? Also explain state and nonce in one sentence each. No real secrets or real tenant values.
```
Acceptance checks: code_challenge is the SHA-256 hash of code_verifier, never the verifier itself; the verifier is sent only at exchange time; a stolen code alone cannot be redeemed; state blocks forged redirects, nonce blocks ID-token replay.

### Security1-P3 · Review my auth configuration
```text
Review this auth configuration for an Angular app and library API. I will paste config with placeholders only ([TENANT_ID], [CLIENT_ID], [API_ID], [REDIRECT_URI]). If you see anything that looks like a real secret, stop and tell me to remove and rotate it. Check: authorization code flow with PKCE (not implicit, not password grant); no client secret in browser code; scopes are least-privilege (books.read for a read-only app, not books.write); the API validates the access token audience, issuer, expiry and scp claim; the ID token is never sent to the API; redirect URIs match exactly. List findings as problem, why it matters, exact fix. Do not change code until I approve.
```
Acceptance checks: every finding cites the exact config line; implicit/password flows and any browser secret are must-fix; scope list matches what the app actually calls; no real secret is repeated back.

### Security1-P4 · Debug a redirect_uri mismatch
```text
Help me debug an identity provider error saying the redirect_uri does not match. Context: Angular app, authorization code flow with PKCE, placeholders only: app redirect [REDIRECT_URI], client [CLIENT_ID], tenant [TENANT_ID]. Do not ask for any secret. Walk me through comparing, character by character, the redirect_uri sent in the authorize request, the one sent in the token exchange, and the one registered for the app: scheme, host, port, path, trailing slash, and http vs https. Explain why the provider requires an exact match, then give me a checklist to find which of the three values differs. One step at a time; wait for my answer.
```
Acceptance checks: all three redirect values compared exactly, including trailing slash and port; the fix changes registration or config, never disables the check; no wildcard redirect suggested; placeholders only.

### Security1-P5 · Quiz me: which token goes where?
```text
Quiz me on OAuth 2.0, OIDC and PKCE, one question at a time, and wait for my answer before revealing the correct one. Use a library API, GET /api/books, and placeholders only, no real secrets. Cover: authentication vs authorization; ID token vs access token vs refresh token and who each is for; predict 200, 401 or 403 for no token, ID token, valid access token, and valid token missing books.read; what code_verifier and code_challenge each do; why implicit flow, password grant and a client secret in a browser app are unsafe; and what scopes and consent mean. Score me at the end and re-ask anything I missed.
```
Acceptance checks: questions arrive one at a time; predictions asked before answers shown; 401/401/200/403 token predictions covered; final score plus re-ask of missed questions; no real secrets requested.

## Worked example
`GET /api/books` with a valid access token (scope `books.read`) gives `200` plus BookDto JSON (`id`, `title`, `authorId`); empty list gives `200 []`, never 404. No token, or the ID token instead of the access token, gives `401` with `WWW-Authenticate: Bearer`. A valid access token missing `books.read` gives `403`.

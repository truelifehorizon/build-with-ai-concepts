# Practice — OAuth 2.0 & OIDC with PKCE — Never Collect Passwords (Concepts: Security1)

- [ ] Predict first (Security1-P0): ID token to `GET /api/books` — 200 or 401? Why?
- [ ] Draw the four actors: user, Angular client, identity provider, library API. Label where the code, code_verifier, code_challenge and each token travel.
- [ ] Trace one sign-in: authorize redirect parameters, signed-in return (code + state), cancelled return (error=access_denied), token exchange (code + code_verifier, no client secret).
- [ ] Compare generated code with practice/ (canonical Book/BookDto Id/Title/AuthorId, CancellationToken everywhere, repository owns SaveChanges).
- [ ] Verify statuses: 200 with valid access token, 401 with no token or ID token, 403 with valid token missing books.read, 200 [] for an empty list.
- [ ] Placeholders only ([TENANT_ID], [CLIENT_ID], [API_ID], [REDIRECT_URI]); if a real secret appears anywhere, remove and rotate it.

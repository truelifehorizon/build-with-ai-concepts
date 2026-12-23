# JWT Dissection: Claims, Decode vs Verify — Build with AI: Concepts (Security 2)

Playlist: **securing-apis** · Branch: `securing-apis/security2-jwt-dissection-claims-decode-vs-verify`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

## Copy-paste AI prompts for your own project

Rule for every prompt below: never paste a real token into an AI chat or a website. Use EXAMPLE/placeholder claim values only, exactly as shown.

### Security2-P1 · Explain these claims (explain)
```text
Here are EXAMPLE JWT claims (placeholders, not a real token):
iss https://login.example.com/<tenant-id>/v2.0, sub user-123-example,
aud api://library, exp 1893456000, iat 1893452400, nbf 1893452400,
scp books.read, tid <tenant-id>.
Explain each claim in one sentence, say which ones my API must
validate before trusting the token, and which ones drive
authorization for GET /api/books.
Acceptance checks: every claim explained; aud, exp and iss named
as validation checks; scp named as the authorization input.
```

### Security2-P2 · Review my verification checklist in code (review)
```text
Here is my API token-validation configuration/code: [PASTE CODE —
no real tokens, secrets, or tenant IDs].
Review it against this checklist and explain first, change nothing:
1) signature verified with issuer public keys (JWKS, kid selection,
key rotation handled); 2) only expected algorithms allowed, alg
none rejected; 3) iss validated; 4) aud validated as this API;
5) exp/nbf lifetime validated with small clock skew; 6) scp/roles
checked for authorization after validation; 7) invalid token -> 401,
authenticated but not allowed -> 403.
Acceptance checks: each checklist item marked pass/fail with the
exact line of code as evidence; missing checks listed first.
```

### Security2-P3 · Debug a 401 from claims (debug)
```text
My library API returns 401 for GET /api/books. I decoded my
development token LOCALLY; here are redacted EXAMPLE-shaped values
only (no real token): iss <issuer>, aud <audience>, exp <time>,
nbf <time>, scp <scopes>, alg <alg>, kid <kid>. The current UTC
time is <now>.
Walk the verification checklist in order — signature/alg, iss, aud,
nbf-exp — and tell me which check most likely failed and what to
inspect next for each possibility. Do not ask me to paste the token.
Acceptance checks: hypotheses ordered by the checklist; each comes
with a concrete local check I can run; no request for a real token.
```

### Security2-P4 · Design scopes vs roles (design)
```text
Context: library API with GET /api/books (read), POST /api/books
(create), DELETE /api/books/{id} (admin only). Users sign in and a
browser app calls the API for them; a background service also calls
the API with no user.
Design the authorization model: which delegated scopes (scp) for
the user flow, which app roles (roles) for the service and admins,
and what aud value the API must require. Explain first why scopes
and roles are not interchangeable, then give the claim checks per
endpoint and the 401 vs 403 outcome for each failure.
Acceptance checks: every endpoint lists its required scp or role;
wrong-aud tokens rejected before authorization; no endpoint trusts
a claim before signature/iss/aud/exp verification.
```

### Security2-P5 · Quiz me: decode vs verify (quiz)
```text
Quiz me on JWTs, one question at a time, and wait for my answer
before revealing each solution. Cover: base64url vs encryption,
header alg/typ/kid, iss/sub/aud/exp/iat/nbf/scp/roles/tid, how
RS256 signing and JWKS verification work, tampered payload,
expired token, wrong audience, alg none, and 401 vs 403. Use only
EXAMPLE placeholder tokens; never ask for a real token.
Acceptance checks: 10 questions; each answer explained against the
verification checklist; final score with the topics to revisit.
```


## Worked example
`GET /api/books/1` → `200` + BookDto JSON · missing id → `404` · empty list → `200 []` (never 404).

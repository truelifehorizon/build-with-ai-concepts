# Angular Sign-In with MSAL: MsalGuard, MsalInterceptor, Expiry — Build with AI: Concepts

Playlist: **securing-apis** · Branch: `securing-apis/security4-angular-sign-in-with-msal-msalguard-msal`

Watch the video, try the prompts in the publish pack, compare with `practice/`, then verify. Standalone library API (/api/books); canonical BookDto (Id, Title, AuthorId) and CreateBookDto (Title, AuthorId). Placeholders only — a SPA has no client secret.

## Predict first
"Predict first: you are signed out and click Add book, which uses MsalGuard. Then you sign in, but your access token expires before POST /api/books. 1) What does the guard do? 2) How does MsalInterceptor get a fresh token? 3) If the API replies 403, should the app retry sign-in? Explain step by step."

## Practice files
- `practice/environment.ts` — placeholders, apiScope api://library/books.read, exact redirectUri.
- `practice/auth.config.ts` — one PublicClientApplication, guard and interceptor config factories, protectedResourceMap with only the API base.
- `practice/main.ts` — initialize before bootstrap. `practice/app.config.ts` — providers.
- `practice/app.routes.ts` — MsalGuard on books/new, public list.
- `practice/app.component.ts` — loginRedirect, logoutRedirect, active-account header signal.
- `practice/books.service.ts` — canonical DTOs, plain HttpClient, no header code.
- `practice/token.service.ts` — acquireTokenSilent, InteractionRequiredAuthError fallback once.
- `practice/book-list.component.ts` — loading, 401 sign-in, 403 access denied, error plus Retry, empty, ready.

## Verify
- Bearer header on /api/books only, nowhere else (DevTools Network tab).
- Signed out: Add book redirects to Entra ID and returns. Direct unauthenticated POST returns 401.
- 403 shows access denied with no sign-in retry. Empty list is 200 with an empty array, never 404.

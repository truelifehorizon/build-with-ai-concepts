# Angular Sign-In with MSAL: MsalGuard, MsalInterceptor & Token Expiry — Build with AI: Concepts (Security 4)

Playlist: **securing-apis** · Branch: `securing-apis/security4-angular-sign-in-with-msal-msalguard-msal`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

## Copy-paste AI prompts for your own project
Version rule for every prompt: first check `package.json` — pin `@azure/msal-browser` and `@azure/msal-angular` to the same major version, adapt every snippet to the versions actually installed, and reject any helper (e.g. an invented `provideMsal`) that your installed version does not export. MSAL v3+ must `initialize()` before bootstrap; follow your version's startup step. Placeholders only — never paste a real client secret (a SPA has none).

### Security4-P1 · Install + configure (build)
```text
Context: standalone Angular app, library API at https://localhost:5001/api,
Entra ID app registrations exist. My package.json is below. [PASTE package.json]
Task: install @azure/msal-browser and @azure/msal-angular at matching major
versions (v3 or later) and write the MSALInstanceFactory returning a
PublicClientApplication. Explain first which values are placeholders and why
a SPA must never contain a client secret. Wait for approval, then code it.
Constraints: clientId '<SPA_CLIENT_ID>'; authority
'https://login.microsoftonline.com/<TENANT_ID>'; redirectUri
'http://localhost:4200' exactly as registered; cacheLocation 'sessionStorage'.
No client secret anywhere. Adapt to the versions in my package.json.
Acceptance checks: both packages share a major version; grep finds no
secret; redirectUri matches the Entra ID registration character for character.
```

### Security4-P2 · Providers in app.config (build)
```text
Context: standalone Angular, MSALInstanceFactory from Security4-P1,
package.json below. [PASTE package.json + app.config.ts]
Task: wire MSAL into app.config.ts. Explain first why the class interceptor
needs provideHttpClient(withInterceptorsFromDi()) and what each factory
provider supplies. Wait for approval, then code it.
Constraints: providers include provideHttpClient(withInterceptorsFromDi()),
{ provide: HTTP_INTERCEPTORS, useClass: MsalInterceptor, multi: true },
MSAL_INSTANCE / MSAL_GUARD_CONFIG / MSAL_INTERCEPTOR_CONFIG factory
providers, and MsalService, MsalGuard, MsalBroadcastService. Guard and
interceptor configs use InteractionType.Redirect. Include the initialize()
startup step required by my installed MSAL version (v3+). Do not invent
helpers my version does not export.
Acceptance checks: app bootstraps with no MSAL initialization error; every
import exists in the installed @azure/msal-angular version.
```

### Security4-P3 · Guard + login UI (build)
```text
Context: MSAL providers wired (Security4-P2), routes: public 'books' list,
'books/new' form. API scope 'api://<API_CLIENT_ID>/books.read'.
Task: protect 'books/new' with canActivate: [MsalGuard]; add loginRedirect /
logoutRedirect and an account signal (signal<AccountInfo | null>) refreshed
after handleRedirectObservable() at startup; template shows username,
Add book and Sign out when signed in, Sign in when signed out. Explain first
why the guard is UX, not security. Wait for approval, then code it.
Constraints: placeholders only; postLogoutRedirectUri 'http://localhost:4200';
hide write UI when signed out but do not rely on hiding for security.
Acceptance checks: signed out, Add book redirects to Entra ID and returns;
signed in, the form opens directly; a direct unauthenticated POST to the
API still returns 401.
```

### Security4-P4 · Interceptor protected-resource map (build + verify)
```text
Context: MsalInterceptor registered (Security4-P2), API base
https://localhost:5001/api, scope 'api://<API_CLIENT_ID>/books.read'.
Task: write MSALInterceptorConfigFactory with a protectedResourceMap pairing
only 'https://localhost:5001/api' with that scope. Explain first what happens
to requests to other origins and why a wildcard key would leak tokens.
Wait for approval, then code it.
Constraints: Map<string, Array<string>>; InteractionType.Redirect; services
use plain HttpClient with no manual Authorization header.
Acceptance checks: Network tab shows 'Authorization: Bearer ...' on
/api/books calls and on no other origin; removing the map entry removes
the header.
```

### Security4-P5 · Debug expiry / 401 vs 403 (review + fix)
```text
Context: Angular + MSAL app; symptoms below. [PASTE symptoms, console errors,
and the relevant auth/interceptor code; package.json versions]
Task: diagnose before changing anything. Explain first which case this is:
expired token (silent renewal should hide it), InteractionRequiredAuthError
(interact once via acquireTokenRedirect), 401 not authenticated (offer
sign-in once), or 403 not allowed (no retry, no sign-in loop). Check
redirect URI exactness, scope names the API, protectedResourceMap contains
only the API address, package majors match, and initialize() runs before
bootstrap. Then propose the smallest fix and wait for approval.
Constraints: no client secret; no retry loops; placeholders
<TENANT_ID>/<SPA_CLIENT_ID>/<API_CLIENT_ID> in anything you show me.
Acceptance checks: expiry renews silently or redirects exactly once; 403
shows a permission message with no sign-in button; no loop after returning
from Entra ID.
```


## Worked example
`GET /api/books/1` → `200` + BookDto JSON · missing id → `404` · empty list → `200 []` (never 404).

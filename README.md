# Angular Routing, Lazy Loading & Guards — Build with AI: Concepts (Angular 3)

Playlist: **angular** · Branch: `angular/angular3-angular-routing-lazy-loading-guards`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

Standalone Concepts episode, generic library example. Angular 22 standalone, zoneless, Signals, OnPush. Canonical BookDto: `id`, `title`, `authorId`. Next: Angular 4, services, dependency injection and interceptors.

## What is in practice/

- `app.routes.ts` — route table: `''` redirect (`pathMatch: 'full'`), `books`, lazy `books/:id` via `loadComponent`, lazy `admin` via `loadChildren` + `canActivate: [authGuard]`, `login`, wildcard `**` last.
- `admin.routes.ts` + `admin.components.ts` — nested admin shell outlet with dashboard / loans / members child routes.
- `auth.guard.ts` — functional `canActivateFn` returning a `UrlTree` to `/login` with `returnUrl`, plus a `canDeactivate` unsaved-changes example. Guard = user experience, not security; the API authorizes every request (401 / 403).
- `auth.service.ts` — minimal signal stand-in so the guard can be tested (real sign-in is in the Securing APIs playlist).
- `book-detail.component.ts` — `:id` as a required string input, `Number()` + validity computed, invalid id makes no API call, detail 404 = not-found with **no Retry**, other errors get Retry.
- `book-list.component.ts` — `search` / `page` query-param inputs, `queryParamsHandling: 'merge'`, empty list `200 []` = "No books yet", never an error.
- `app.component.ts` — shell with `routerLink`, `routerLinkActive`, `router-outlet`. `login.component.ts` — `returnUrl` input, local paths only. `not-found.component.ts` — wildcard page.
- `app.config.ts` — `provideRouter(routes, withComponentInputBinding(), withPreloading(PreloadAllModules))`, zoneless, `provideHttpClient(withFetch())`.
- `book.model.ts` — canonical `BookDto`.

Hand-reviewed snippets, not compiled in CI yet. API assumed at `/api/books` (`GET /api/books`, `GET /api/books/{id}`).

## Worked example

- `/` redirects to `/books`. `/books/42` downloads the detail chunk on first visit, then `GET /api/books/42` gives `200` with `{ "id": 42, "title": "Dune", "authorId": 7 }`.
- Signed-out `/admin/loans` redirects to `/login?returnUrl=/admin/loans`.
- `/books/999` gives API `404`: not-found page, no Retry. Empty catalogue gives `200 []`: "No books yet".
- `/nope` matches wildcard `**`: page not found.

## Copy-paste AI prompts for your own project

### Angular3-P0 · Predict first (the on-screen prompt)
```text
Predict first: a signed-out user opens /admin/loans, then a signed-in user opens /books/999 and the API returns 404. 1) Which lazy chunks download, and when? 2) Where does the guard send the signed-out user? 3) Does the book page show Retry? Explain step by step, then show the routes and guard code.
```
Acceptance checks: signed-out /admin/loans redirects to /login with returnUrl=/admin/loans and the admin chunk is not needed; /books/999 loads the detail chunk once, shows a not-found page for the 404 with NO Retry; chunks download on first visit (or by preloading), never as a security boundary.

### Angular3-P1 · Design the route table first
```text
Explain first, no code yet. Angular 22 standalone library app, zoneless, Signals, OnPush. Pages: book list, book detail, admin dashboard/loans/members, login, not-found. Propose the route table: path, component or lazy loader, guards, order, empty-path redirect with pathMatch 'full', wildcard ** last, and why. Mark parameter routes (books/:id) vs query params (search, page). Canonical BookDto: id, title, authorId. Wait for my approval.
```
Acceptance checks: wildcard last and redirect pathMatch 'full' justified; detail lazy via loadComponent, admin lazy via loadChildren with canActivate; param vs query param split named; no code before approval.

### Angular3-P2 · Build routes with lazy detail and admin
```text
Context: Angular 22 standalone app, app.routes.ts, provideRouter with withComponentInputBinding in app.config.ts. Task: '' redirects to 'books' with pathMatch 'full'; 'books' BookListComponent; 'books/:id' lazy via loadComponent importing BookDetailComponent; 'admin' lazy via loadChildren importing ADMIN_ROUTES (children dashboard, loans, members in an admin shell outlet) with canActivate [authGuard]; 'login' LoginComponent; '**' NotFoundComponent last. Explain first which chunk each lazy route creates, then code. Checks: / redirects to /books; first /books/42 downloads the detail chunk once; /nope shows not-found; initial bundle has neither detail nor admin code.
```
Acceptance checks: route table matches the spec exactly; chunks verified in DevTools Network; wildcard last; nested admin children render in the admin outlet.

### Angular3-P3 · Read route and query params as inputs
```text
Context: Angular 22 with withComponentInputBinding. BookDetailComponent at /books/:id, BookListComponent at /books?search=dune&page=2. Task: detail declares id as a required string input, converts with Number() in a computed, and shows an invalid-id state for NaN without calling the API; navigating 42 to 43 must update the book (component is reused). List reads search and page as inputs with defaults and updates page with router.navigate queryParamsHandling 'merge' so search survives. Detail 404 shows not-found with NO Retry; empty list 200 [] shows 'No books yet'. Explain input binding vs snapshot first, then code.
```
Acceptance checks: /books/abc makes no API call; 42 to 43 reloads book 43; refresh on ?search=dune&page=2 keeps the view; 404 detail has no Retry; empty list is not an error.

### Angular3-P4 · Functional guard with returnUrl
```text
Context: Angular 22 standalone app, AuthService with isSignedIn() as a signal/computed, lazy /admin route, /login route. Task: write authGuard as a CanActivateFn that injects AuthService and Router, returns true when signed in, otherwise returns router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } }). Login reads returnUrl as an input, only accepts local paths, navigates back after sign-in. Explain why a UrlTree beats returning false, and why the guard is UX, not security, then code. Checks: signed-out /admin/loans lands on /login?returnUrl=/admin/loans, returns after sign-in, no loop on /login.
```
Acceptance checks: UrlTree redirect with returnUrl; local-path check on returnUrl; guard named as UX only, API still authorizes; no loop.

### Angular3-P5 · Audit guards vs API security
```text
Review only, do not change code yet. For every guarded Angular route in my app, list: path, guard kind (canActivate, canActivateChild, canDeactivate, canMatch), what it checks, and the API endpoints that page calls. For each endpoint state the API response unauthenticated (expect 401) and signed-in-but-not-allowed (expect 403), verified by calling the API directly. Flag guard-or-chunk-as-security, plain href internal navigation, and wildcard not last. Wait for my decision before editing.
```
Acceptance checks: every guarded route mapped to endpoints with 401/403 expectations; guard-as-security, href reloads and wildcard order explicitly checked; no edits before approval.

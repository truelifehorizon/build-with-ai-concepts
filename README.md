# Angular Services, Dependency Injection & HTTP Interceptors — Build with AI: Concepts (Angular 4)

Playlist: **angular** · Branch: `angular/angular4-angular-services-dependency-injection-http-inte`

Standalone Concepts episode with a generic library API (`/api/books`). Angular 22 standalone, zoneless, Signals, OnPush. Canonical DTOs in camelCase: `BookDto` is id, title, authorId; `CreateBookDto` and `UpdateBookDto` are title, authorId with no id (the server owns the id). DI theory is owned by the SOLID playlist; real MSAL sign-in is owned by the Securing APIs playlist — the token here is a placeholder signal only, never paste a real token anywhere.

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

## What the practice code shows

- `practice/book-dtos.ts` — canonical `BookDto` / `CreateBookDto` / `UpdateBookDto`.
- `practice/api-base-url.ts` — `API_BASE_URL` InjectionToken (a value dependency).
- `practice/books.service.ts` — `BooksService`, providedIn root (one shared instance), `inject(HttpClient)` + `inject(API_BASE_URL)`, typed getAll/getById/create/update/remove, plus `listResource()` httpResource (call in an injection context only).
- `practice/book-draft.service.ts` — no providedIn: provided per component, so each list owns its draft.
- `practice/auth-session.service.ts` — placeholder token signal (MSAL owned by Securing APIs).
- `practice/interceptors.ts` — functional `authInterceptor` (clone, Authorization header only on own API URLs, unchanged otherwise) and `errorInterceptor` (401 to /login once with returnUrl, 403 no login loop, always rethrow with status intact).
- `practice/app.config.ts` — `provideHttpClient(withInterceptors([authInterceptor, errorInterceptor]))`, `provideRouter(routes)`, API base URL via useValue; useClass/useFactory alternatives in comments.
- `practice/book-list.component.ts` — standalone OnPush list, `providers: [BookDraftService]`, loading / error with Retry / empty / render states.
- `practice/app.routes.ts`, `practice/login.component.ts` — routes and the honest 401 landing page.

Hand-reviewed, not compiled in CI yet.

## Worked example

- `GET /api/books` gives 200 with a BookDto array; an empty catalogue is `200 []` — success, show the empty message, never 404.
- `GET /api/books/999` (missing) gives 404 — detail not-found, no Retry button.
- List failure shows an error state with Retry; Retry reloads the httpResource.
- 401 Unauthorized: session cleared, /login once with returnUrl, no redirect loop.
- 403 Forbidden: signed in but not allowed — not-allowed message, never a login loop.
- Two book lists: one shared root `BooksService`, two per-component `BookDraftService` instances.
- Interceptor order: request out auth then error then network; errors back error first.

## Copy-paste AI prompts

### Angular4-P0 · Predict first (the on-screen prompt)

```text
Predict first: BooksService is providedIn root, but BookDraftService is in one component's providers, and interceptors are [authInterceptor, errorInterceptor]. 1) How many instances of each service exist when two book lists render? 2) Which interceptor sees the request first, and which sees a 401 first? 3) What happens on 401, on 403, and on an empty list? Explain step by step.
```

Acceptance checks: BooksService one shared root instance for both lists; BookDraftService one instance per component, so two; authInterceptor sees the request first, errorInterceptor sees a 401 first on the way back; 401 clears session and goes to login once, 403 shows not-allowed with no login loop, empty list is 200 with an empty array and an empty message.

### Angular4-P1 · Design services and scopes before coding

```text
Explain first, no code yet. Angular 22 standalone, zoneless library app calling GET /api/books. BookDto is id, title, authorId; CreateBookDto and UpdateBookDto are title, authorId with no id (camelCase). Propose services (name, responsibility, state), where each is provided and why, plus what needs an InjectionToken. Flag draft state versus singletons. Wait for approval. Example: BooksService, providedIn root, typed getAll and getById.
```

Acceptance checks: every service names its scope and the sharing consequence; draft state is per-component, catalogue and session are root singletons; DTO fields exactly id, title, authorId with no id on create or update; no URL strings proposed for components.

### Angular4-P2 · Build BooksService with inject() and a token

```text
Context: Angular 22 standalone zoneless app; BookDto id, title, authorId; Create/Update DTOs title, authorId, no id. Task: API_BASE_URL InjectionToken provided in app.config.ts with useValue '/api'; BooksService providedIn root with inject(HttpClient) and inject(API_BASE_URL); getAll, getById(id), create(dto), update(id, dto) and remove(id) returning observables; listResource() httpResource with defaultValue empty array, injection-context only. Explain why the generic type does not validate JSON. Wait for approval, then code. Checks: no URLs in components; empty list never 404.
```

Acceptance checks: service matches the canonical DTOs exactly; inject() only in fields; token supplied once in app.config; list states loading, error with Retry, empty, render kept separate; no runtime-validation claim for the generic type.

### Angular4-P3 · Functional auth and error interceptors

```text
Context: Angular 22 app; AuthSessionService placeholder token signal (real MSAL later; never paste a real token). Task: authInterceptor cloning with Authorization Bearer plus token only when a token exists AND the URL starts with the API base URL plus a slash, otherwise unchanged. errorInterceptor: 401 clears session, /login once with returnUrl; 403 never navigates; always rethrow. Register with withInterceptors, explain order out and back. Wait for approval, then code. Checks: header on /api/books only; 401 login once; 403 not-allowed.
```

Acceptance checks: clone not mutation; token only on own API URLs; 401 handled once with returnUrl and no redirect loop; 403 never navigates to login; errors rethrown with status intact; placeholder token only, no real secret anywhere.

### Angular4-P4 · Audit DI scope and interceptor order

```text
Review only, do not change code yet. List every injectable: class, provided where (providedIn root or which component providers), lifetime consequence, and whether scope matches who shares its state. Trace one request through withInterceptors and the error back in reverse. Flag inject() outside an injection context, token leaks, swallowed errors, 401 loops, 403 to login, and list 404 branching. Wait for my decision.
```

Acceptance checks: every injectable listed with scope and consequence; request and error order traced both ways; each flag cites the exact line; list 404 branching and empty-list handling checked separately from detail 404.

### Angular4-P5 · Quiz me: instances, order, outcomes

```text
Quiz me on Angular services, dependency injection and HTTP interceptors, one question at a time, waiting for my answer before revealing the correct one. Library API GET /api/books, BookDto id, title, authorId, placeholders only. Cover: root versus component providers, inject() field versus handler, useValue/useClass/useFactory, interceptor order, empty list, 401, 403, detail 404, generic types and JSON. Score me and re-ask misses.
```

Acceptance checks: questions arrive one at a time; predictions asked before answers shown; instance counts, order and all four outcomes covered; final score plus re-ask of missed questions; no real token requested.

## Next

Angular 5: Signal Forms — validation, touched state and honest error messages.

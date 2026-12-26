# Angular Signal Forms & Validation: Touched Errors and Server 400s — Build with AI: Concepts (Angular 5)

Playlist: **angular** · Branch: `angular/angular5-angular-signal-forms-validation-touched-errors`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify. Standalone library example only (`/api/books`).

Canonical contract: CreateBookDto/UpdateBookDto = `title` (required, max 200) + `authorId` (at least 1), **no id** in the request body. BookDto = `id`, `title`, `authorId`. Angular 22 standalone, zoneless, OnPush, Signal Forms (`form()`, `[formField]`, schema validators, `submit()`, `submitting()`, `fieldTree` server errors). Client validation is user experience; the server validates again and is the final authority. Practice code is hand-reviewed against the Angular Signal Forms documentation, not compiled in CI yet.

## Practice files
- `practice/book-form.component.ts` — the real Signal Form component (create + edit, touched errors, 400 mapping, network retry, update 404 gone, reset only on success)
- `practice/books.service.ts` — POST create (201), PUT update (204/404), GET by id for prefill
- `practice/book-dtos.ts` — BookDto / CreateBookDto / UpdateBookDto
- `practice/api-base-url.ts`, `practice/app.config.ts` — API base URL token, standalone zoneless config

## Copy-paste AI prompts for your own project

### Angular5-P0 · Predict first (the on-screen prompt)

```text
Predict first: a form has title empty and authorId 0, the user presses Add book, then fixes both and the API returns 400 for Title. 1) Does the first submit call the API? 2) Which errors show, and when? 3) Where does the server Title error appear, and is the typed input kept? Explain step by step using Angular 22 Signal Forms, CreateBookDto with title and authorId only, and no id in the request body.
```

Acceptance checks: the first submit does not call the API (submit marks fields touched, validation fails, the action does not run); Title is required and Author ID must be at least 1 show after that submit attempt; the server Title error is mapped back under the title field via fieldTree, and the typed input is kept; no id is sent in the body.

### Angular5-P1 · Model + schema first (setup/design)

```text
Context: Angular 22, standalone, zoneless, OnPush, Signal Forms from '@angular/forms/signals'. Canonical contract: Create/UpdateBookDto exactly { title, authorId }, no id; BookDto { id, title, authorId }; title required max 200, authorId at least 1. Design (explain first, no template) the model signal { title: string, authorId: number | null } and form() schemaPath schema: required, maxLength 200, min 1, validate title not only spaces and authorId whole number, human messages. Wait for approval.
```

Acceptance checks: model is a signal with authorId number | null; rules live in the form() schema, not template attributes; no id anywhere in the request shape; messages are human sentences.

### Angular5-P2 · Template binding + touched errors (build)

```text
Context: approved P1 model/schema. Build the template: import FormField, labelled inputs bound [formField] to bookForm.title and bookForm.authorId (type number), form novalidate, errors only when touched and invalid, loop errors() track e.kind, print e.message. Checks: no errors on first paint; tabbing through empty title shows Title is required under title only; typing updates the model; dirty = changed, touched = focused and left. Explain first.
```

Acceptance checks: no errors on first paint; one touched empty field shows one message under that field only; untouched fields stay quiet; labels wrap inputs.

### Angular5-P3 · Submit lifecycle + create (build)

```text
Context: POST /api/books, CreateBookDto { title, authorId } no id, returns 201 + BookDto. Wire onSubmit: preventDefault, then submit(bookForm, { action }). Submit marks touched, blocks action while invalid, button disabled only while submitting() (not merely invalid). In the action guard authorId null, trim title, post via BooksService with firstValueFrom, confirm saved, reset only after 201. Checks: invalid sends no request; double-click cannot send twice; input survives failure.
```

Acceptance checks: no request while invalid; button disabled only while submitting; payload in DevTools is exactly title and authorId; reset happens only after 201.

### Angular5-P4 · Map API 400 field errors, keep input (build)

```text
Context: POST/PUT may return 400 problem details, errors keyed Title/AuthorId or title/authorId. Catch HttpErrorResponse: for 400 normalise keys to lowercase, map title to bookForm.title and authorid to bookForm.authorId, return { fieldTree, kind: 'server', message }; unknown keys become one general message. Network/500: general retry message, keep input. Update PUT sends no id in body; 204 saved; 404 gone: disable saving, back to list, no retry. Never reset on failure.
```

Acceptance checks: both key casings map to the right fields; unknown keys surface as a general message; network failure keeps input and retries via submit; update 204 saves, 404 disables with no retry.

### Angular5-P5 · Audit my form (review/verify)

```text
Review only, pass/fail with evidence: Create/UpdateBookDto { title, authorId } no id in body, BookDto { id, title, authorId }; title required max 200, authorId at least 1, in form() schema not template; authorId number|null with null guard; errors only touched and invalid; submit(bookForm, { action }), button disabled on submitting() only; pending() not confused with submitting(); 400 keys normalised and mapped via fieldTree, unknown keys general message; input kept on 400/500/network, reset only after 201/204; update 404 no retry; server validation exists.
```

Acceptance checks: every item reported pass/fail with a code reference; any id in a request body, reset on failure, or disabled-while-invalid button is flagged as must-fix.

## Worked example
POST /api/books with `{ "title": "Dune", "authorId": 7 }` (no id) gives 201 Created + `{ "id": 42, "title": "Dune", "authorId": 7 }`. A 400 problem-details body lists errors by field (keys may be `Title`/`AuthorId` or `title`/`authorId`); map each message back to its field and keep the typed input. Network failure: general message, keep input, retry submit. PUT /api/books/42 gives 204 saved, or 404 gone with no retry.

# Angular Signal Forms & Validation: Touched Errors and Server 400s — Build with AI: Concepts (Angular 5)

Playlist: **angular** · Branch: `angular/angular5-angular-signal-forms-validation-touched-errors`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

## Copy-paste AI prompts for your own project
### Angular5-P1 · Model + schema first (setup/design)

```text
Context: Angular 22, Signal Forms from '@angular/forms/signals', library
example only. Task: design (explain first, no template yet) a form model for
adding a book: title (string), author (string), pages (number | null, because
clearing a number input gives null). Show the signal model and the form()
schema with required on all three fields and min 1 on pages, each with a human
message. Worked example of the format: required(p.title,
{ message: 'Title is required.' }). Wait for my approval before the template.
```

### Angular5-P2 · Template binding + touched errors (build)

```text
Context: the approved model/schema from P1. Task: build the template importing
FormField, binding each labelled input with [formField] (pages uses
type="number"), and show each field's errors only when that field is touched
and invalid, looping errors() tracked by e.kind and printing e.message.
Acceptance checks: on first paint no errors show; tabbing through an empty
title shows "Title is required." under title only; typing updates the model
signal. Explain first, then code.
```

### Angular5-P3 · Submit lifecycle (build)

```text
Context: Angular 22 Signal Forms book form. Task: wire submit with the
submit() function so it marks fields touched, blocks the action while invalid,
and disables the button only while bookForm().submitting() is true (not while
merely invalid, so a submit attempt can reveal errors). Inside the action,
guard pages === null explicitly before building the payload. Explain the order
(touched, checked, busy) first. Acceptance: double-click cannot submit twice.
```

### Angular5-P4 · Map API 400 field errors, keep input (build)

```text
Context: POST /api/books may return 400 with JSON like
{ "errors": { "title": ["Title already exists."], "pages": ["Pages looks too
high."] } }. Task: in the submit action, catch HttpErrorResponse, and for
status 400 return submission errors mapping title/author/pages to
{ fieldTree: bookForm.title, kind: 'server', message } etc.; unknown fields
become one form-level message; non-400 errors rethrow to a general
"could not save, retry" message. Never reset the model on failure: typed
input must survive. Acceptance: a duplicate title shows its message under
title with all typed values intact.
```

### Angular5-P5 · Audit my form (review/verify)

```text
Review only, do not edit yet. Check my Angular Signal Form against this list
and report pass/fail with evidence per item: rules live in the form() schema
(not template attributes); pages is number | null with an explicit null guard;
errors display only when touched && invalid; submit uses submit() and the
button disables on submitting() only; 400 field errors map back via fieldTree;
input is preserved on 400/500/network failure; server validation still exists
(client checks are feedback, not authority). Worked example: "touched gating:
pass - @if (bookForm.title().touched() && ...invalid())".
```

### Angular5-P6 · On-screen prompt (full form)

```text
Build an Angular 22 Signal Form for adding a library book with title, author,
and pages. Use form and formField, required on all three fields, and min 1 on
pages. Show each error only after its field is touched. On submit, post to
/api/books, map any 400 field errors back to their fields, and keep the typed
input. Explain each step first.
```


## Worked example
`GET /api/books/1` → `200` + BookDto JSON · missing id → `404` · empty list → `200 []` (never 404).

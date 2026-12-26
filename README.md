# DTOs: The Entity Never Leaves the API in C# — Build with AI: Concepts (DTO 1)

Playlist: **dtos** · Branch: `dtos/dto1-dtos-the-entity-never-leaves-the-api`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

Standalone library API (`/api/books`). Book entity contract fields: Id, Title, AuthorId. Entity-only fields: Price (server-side in this example), CostPrice, InternalNotes, CreatedByUserId, Loans navigation. Output is BookDto(Id, Title, AuthorId) only. Input is separate CreateBookDto and UpdateBookDto types, each Title `[Required, StringLength(200)]` and AuthorId `[Range(1, int.MaxValue)]`, no Id. The IBookRepository contract is taught in the Repository playlist; the controller separation is Single Responsibility from the SOLID playlist. Next: DTO 2, mapping DTOs with AI.

## Copy-paste AI prompts for your own project

### DTO1-P1 · Split the entity into input and output DTOs (build)
```text
Context: ASP.NET Core library API at /api/books. The Book entity has
Id, Title, AuthorId, plus entity-only Price (server-side in this
example), CostPrice, InternalNotes, CreatedByUserId and a Loans
navigation property. [PASTE Book AND BooksController]
Task: explain first why the entity must never be the API contract
(leaks on the way out, over-posting on the way in). Wait for my
approval, then create BookDto as a record with Id, Title, AuthorId
and a static From(Book) method, plus separate CreateBookDto and
UpdateBookDto classes, each with Title [Required, StringLength(200)]
and AuthorId [Range(1, int.MaxValue)], and no Id. Update
BooksController ([ApiController, Route("api/books")]) so DTOs go in
and out, CancellationToken is passed to IBookRepository, and the
controller never calls SaveChanges.
Constraints: no entity in any action signature; extra JSON fields
such as id, costPrice and createdByUserId must have nowhere to bind
(they are ignored by default binding, not an error).
Acceptance checks: GET /api/books/42 gives 200 and exactly
{ "id": 42, "title": "Dune", "authorId": 7 }; a missing id gives
404; an empty list gives 200 []; POST missing title gives an
automatic 400 problem-details body with errors before the action
runs; valid POST gives 201 with a BookDto.
```

### DTO1-P2 · Server recomputes money (build, trust boundary)
```text
Explain first why the browser must never set prices. Then, after my
approval, implement checkout input as items only:
{ "items": [{ "bookId": 42, "quantity": 2 }] }, with quantity
validated at least 1 and no price field anywhere in the input DTO.
The API loads each book server-side, reads its Price, computes the
total itself, rejects an unknown bookId with 400 naming that bookId,
and returns the computed total.
Acceptance checks: book 42 priced 19.99 with quantity 2 gives total
39.98; adding a tampered "price": 0.01 field changes nothing because
it has nowhere to bind; quantity 0 gives 400; an unknown bookId
gives 400.
```

### DTO1-P3 · On-screen prompt (verbatim, scene 13)
```text
Here is a proposed create-book DTO: id, title, authorId, costPrice, createdByUserId. Which fields should the client never send, and why? What should CreateBookDto contain instead, with what validation? Explain in plain language.
```

### DTO1-P4 · Validation layers audit (review)
```text
Explain first the three validation layers: the browser form (user
experience), DTO attributes on CreateBookDto and UpdateBookDto (the
API contract, enforced automatically by [ApiController] with a 400
problem-details errors body before the action runs), and database
constraints (last line of defence). Then audit my pasted DTO and
form code: [PASTE CODE]. List rules present in only one layer, rules
missing entirely, and any place the API trusts a client-supplied
value such as price, costPrice or createdByUserId. Propose the
smallest fixes and wait for my approval.
Acceptance check: raw requests that bypass the UI still cannot
create invalid data or set entity-only fields.
```

### DTO1-P5 · Nested or flattened design check (review)
```text
Here is a proposed BookDto shape: [PASTE SHAPE]. Explain first
whether it should stay flat with authorId, or deliberately nest an
author object with id and name, based on the screen that receives
it. Flag any place it nests the entity graph itself (Book, Loans,
Book again) or exposes entity-only fields Price, CostPrice,
InternalNotes or CreatedByUserId. Recommend one shape and wait for
my approval before writing code.
Acceptance checks: the recommended shape contains no entity-only
field and no cycle; every field is justified by the receiving
screen.
```

## Worked example
`GET /api/books/42` gives `200` plus `{ "id": 42, "title": "Dune", "authorId": 7 }`; a missing id gives `404`; an empty list gives `200 []` (never 404). POST missing title gives an automatic `400` problem-details errors body from `[ApiController]` before the action runs; valid POST gives `201`. Checkout items `[{ "bookId": 42, "quantity": 2 }]` with server-side Price 19.99 gives total 39.98; unknown bookId gives `400`; a tampered price field is ignored because it has nowhere to bind.

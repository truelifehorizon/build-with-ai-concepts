# JWT Dissection: Claims, Decode vs Verify — Build with AI: Concepts (Security 2)

Playlist: **securing-apis** · Branch: `securing-apis/security2-jwt-dissection-claims-decode-vs-verify`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify. All token values are EXAMPLE placeholders — never paste a real token into a website or an AI chat; decode locally only.

## Copy-paste AI prompts

### Security2-P1 · Predict: decode vs verify (on-screen prompt, verbatim)

```text
Predict first: an EXAMPLE token for GET /api/books has scp books.read, aud api://library, and exp in the past. 1) Can anyone decode and read those claims? 2) Will the API accept it: 200 or 401, and why? 3) If I edit scp to books.write, what breaks? Explain decode versus verify.
```

More prompts (explain claims, review verification code, debug a 401, design scopes vs roles, quiz) are in the video publish pack.

## Worked example
Valid EXAMPLE-shaped token with scp books.read and aud api://library: `GET /api/books` gives `200` + BookDto list (empty list is `200 []`, never 404). Expired or tampered token: `401`, database untouched. Valid token without books.read: `403`.

## Code
`practice/Program.cs` — JwtBearer validation (Authority/Audience placeholders, RS256 only, small clock skew, MapInboundClaims false) + books.read policy.
`practice/BooksController.cs` — canonical Book/BookDto/CreateBookDto/UpdateBookDto/IBookRepository (CancellationToken everywhere, Task<bool> Update/Delete, repository owns SaveChanges) with authorized GET actions.
Hand-reviewed, not compiled.

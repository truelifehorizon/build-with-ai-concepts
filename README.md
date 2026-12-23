# Validation & the Options Pattern — 400 Before Your Action Runs (Concepts: DotNet5)

Playlist: **dotnet** · Branch: `dotnet/dotnet5-validation-the-options-pattern`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

## Copy-paste AI prompts

### DotNet5-P1 · Add DataAnnotations + prove the automatic 400 (build)
```text
Context: ASP.NET Core controller API, [ApiController], POST /api/books takes
BookInputDto (Title, Author, Price decimal, PublishedYear int?). Explain
first, then add DataAnnotations only: Title [Required] +
[StringLength(120, MinimumLength = 1)], Author [Required, StringLength(80)],
Price [Range(typeof(decimal), "0.01", "10000")]. Do not add a manual
ModelState check in the action — tell me why it would never run. Show me
three requests with predicted results before I run them: empty title +
price -5; missing author; a fully valid book.
```
Acceptance checks: invalid requests return 400 ValidationProblemDetails with errors keyed Title/Price/Author and the action/database are never reached; the valid request returns 201; no manual ModelState branch was added.

### DotNet5-P2 · FluentValidation for a conditional rule (build)
```text
Context: ASP.NET Core, BookInputDto (Title, Author, Price, PublishedYear
int?). Explain first when FluentValidation beats DataAnnotations here, then
write BookInputValidator : AbstractValidator<BookInputDto>: Title NotEmpty +
MaximumLength(120), Author NotEmpty + MaximumLength(80), Price
GreaterThan(0), PublishedYear LessThanOrEqualTo the current year only When
it has a value. Register with
AddValidatorsFromAssemblyContaining<BookInputValidator>(), call
ValidateAsync in the controller, and return a 400 with field errors when
invalid. Do not also keep DataAnnotations on the same fields.
```
Acceptance checks: a future PublishedYear returns 400 naming PublishedYear; a null PublishedYear passes; empty title returns 400; rules exist in exactly one system, not duplicated; a unit test can instantiate the validator without a web server.

### DotNet5-P3 · Options pattern with ValidateOnStart (build)
```text
Context: ASP.NET Core Program.cs, appsettings has a "Library" section with
PageSize and MaxLoanDays. Explain first, then create LibraryOptions with a
SectionName constant, [Range(1, 100)] PageSize default 20 and
[Range(1, 60)] MaxLoanDays default 14. Register with AddOptions, Bind the
Library section, ValidateDataAnnotations, a custom Validate check that
MaxLoanDays >= 7 with a clear message, and ValidateOnStart. Show me how to
override PageSize with an environment variable, and predict what happens at
startup if PageSize is 500.
```
Acceptance checks: the app starts with PageSize 20; PageSize 500 fails at startup (not on first request) naming the setting; Library__PageSize=50 overrides without a code change; no secret is placed in appsettings.

### DotNet5-P4 · Audit my IOptions choice (review)
```text
Audit this code [PASTE REGISTRATION + CONSUMERS] and tell me, for each
consumer, whether IOptions, IOptionsSnapshot or IOptionsMonitor is correct.
Flag specifically: IOptionsSnapshot injected into a singleton; IOptions used
where configuration changes must be seen; IOptionsMonitor read once and
cached forever. For each finding give: the line, the lifetime problem, and
the smallest fix. Do not change code until I approve.
```
Acceptance checks: every consumer is classified by lifetime (singleton/scoped); any snapshot-into-singleton captive dependency is flagged; fixes name the exact interface swap, not a rewrite.

### DotNet5-P5 · Quiz me: predict the failure (predict-first)
```text
Quiz me one question at a time and wait for my answer before revealing the
correct one. Use a library API, POST /api/books, BookInputDto with
DataAnnotations, and LibraryOptions validated on start. Cover: predict
400 or 201 for empty title, negative price, and a valid book, and whether
the action and database run; which fields appear in the errors object;
DataAnnotations vs FluentValidation for a future PublishedYear rule;
PageSize = 500 at startup vs on first request; and IOptions vs
IOptionsSnapshot vs IOptionsMonitor in a controller and in a background
service. Score me at the end and re-ask anything I missed.
```
Acceptance checks: predictions are asked before answers are shown; the automatic-400 and ValidateOnStart cases are both covered; final score plus a re-ask of missed questions.


## Worked example
`GET /api/books/1` → `200` + BookDto JSON · missing id → `404` · empty list → `200 []` (never 404).

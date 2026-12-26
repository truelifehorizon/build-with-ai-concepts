# SOLID Explained: Single Responsibility + Open/Closed in C# — Build with AI: Concepts (SOLID 1)

Playlist: **solid-di** · Branch: `solid-di/solid1-solid-explained-single-responsibility-open-close`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

All five SOLID letters: Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion. This video teaches S and O on a library API (`/api/books`, Book Id/Title/AuthorId, BookDto). The IBookRepository contract is taught in the Repository playlist.

## Copy-paste AI prompts for your own project

### SOLID1-P1 · Design the Single Responsibility split (design)
```text
Context: ASP.NET Core library API. My LoanService validates the member
email, queries EF Core through LibraryDbContext, calculates fines,
sends email, and builds a PDF receipt. [PASTE LoanService]
Task: explain first which responsibilities should move out and where
each one goes, naming the separate reason to change for each new
class. Wait for my approval, then show the split classes, keeping the
loan rules in LoanService.
Constraints: do not change the public behaviour of LoanService; data
access goes behind IBookRepository; email behind IEmailNotifier.
Acceptance checks: every class can be described in one sentence
without the word "and"; LoanService contains no EF Core, email, or
PDF code.
```

### SOLID1-P2 · Build the IFinePolicy set (build)
```text
Context: library API. BookCategory is Standard, Children, Reference.
FineCalculator currently uses if/else branches: Standard 0.50/day,
Children 0.10/day, Reference 1.00/day, zero or negative days = 0.
Task: explain first how an IFinePolicy interface (Category +
Calculate(daysLate)) removes the branches. Wait for approval, then
implement StandardFinePolicy, ChildrenFinePolicy and
ReferenceFinePolicy, a FineCalculator that receives
IEnumerable<IFinePolicy>, picks the matching Category, and throws
InvalidOperationException when no policy matches, plus the
dependency-injection registrations in Program.cs:
AddScoped<IFinePolicy, StandardFinePolicy>() and one line per policy.
Constraints: negative days never produce a negative fine (guard with
Math.Max(daysLate, 0)); adding a future category must require only a
new class plus registration, with zero edits to FineCalculator or the
existing policies.
Acceptance checks: Standard 4 days = 2.00; Children 4 days = 0.40;
Reference 4 days = 4.00; 0 days = 0 for every category; an
unregistered category throws instead of returning 0.
```

### SOLID1-P3 · On-screen prompt (verbatim, scene 12)
```text
Refactor this tangled LoanService for a library API. Explain first which responsibilities move out, and where each one goes. Then show the split classes, keeping the loan rules in LoanService. Do not change the public behaviour. List how you would verify each class now has one reason to change.
```

### SOLID1-P4 · Review AI code for S and O violations (review)
```text
Here is code an AI generated for my library API: [PASTE CODE]
Review it against two principles only. Explain first, then list
findings with the exact class and line for each:
1. Single Responsibility — which classes have more than one reason
   to change? Name each reason (policy, provider, rates, layout).
2. Open/Closed — where would a new case (for example a new book
   category) force an edit to tested code instead of a new class?
Also flag over-engineering: interfaces or tiny classes with no real
variation point or second reason to change. Do not rewrite code yet.
Acceptance checks: every finding names a concrete future change
that would hurt; no finding is just "this class is long".
```

### SOLID1-P5 · Exercise: add RareFinePolicy (build + verify)
```text
Context: IFinePolicy, StandardFinePolicy, ChildrenFinePolicy,
ReferenceFinePolicy and FineCalculator from this video.
Task: add a Rare category at 2.00/day. Explain first every file you
will touch and confirm FineCalculator and the existing policies are
not among them. Wait for approval, then implement RareFinePolicy
(plus the new BookCategory value and its AddScoped registration).
Acceptance checks: Rare 3 days late = 6.00; Standard and Children
results unchanged; show a diff proving no existing policy class or
FineCalculator was edited.
```

## Worked example
`GET /api/books/1` gives `200` plus BookDto JSON; a missing id gives `404`; an empty list gives `200 []` (never 404). Fines: Standard 0.50/day, Children 0.10/day, Reference 1.00/day, negative days guarded to zero, an unregistered category throws InvalidOperationException.

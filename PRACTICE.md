# Practice — SOLID Explained: Single Responsibility + Open/Closed in C# — Build with AI: Concepts (SOLID 1)

- [ ] Predict first: which responsibilities leave LoanService, and where does each go?
- [ ] Run the on-screen prompt (SOLID1-P3) and compare with scene 4 of the video
- [ ] Compare generated code with practice/ (LoanService split, IFinePolicy set, DI registrations)
- [ ] Verify fines: Standard 4 days = 2.00, Children 4 days = 0.40, Reference 4 days = 4.00, 0 or negative days = 0
- [ ] Verify a missing policy throws InvalidOperationException (never silently 0)
- [ ] Exercise: add Rare category + RareFinePolicy (2.00/day), register it, verify Rare 3 days = 6.00 with no edits to FineCalculator or existing policies
- [ ] Verify controller: GetById passes CancellationToken, null book = 404, Book mapped to BookDto = 200

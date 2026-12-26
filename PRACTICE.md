# Practice — SOLID L + I + D Explained: Liskov, Interface Segregation, Dependency Inversion — Build with AI: Concepts (SOLID 2)

- [ ] Predict first: which principle breaks first in your code, and which line gives it away? Then run the on-screen prompt (SOLID2-P4)
- [ ] Compare generated code with practice/ — same five canonical methods, bool false = missing, no SaveChangesAsync on the interface
- [ ] Split one fat interface by client need (IBookQueries / IBookCommands / ILoanReminders shape); no throwing stubs remain
- [ ] Add one contract test running unchanged against real + fake: missing id null, missing update/delete false, added book fetched, get all ordered by Title
- [ ] Verify statuses: found book 200 + BookDto, missing book 404, empty list 200 [] (never 404)

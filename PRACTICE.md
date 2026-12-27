# Practice — DotNet1: C# Essentials, Async Without Deadlocks

- [ ] Predict first (P0), then run the prompt and compare with the worked example
- [ ] Solution groups projects; each project compiles; Nullable is enabled everywhere
- [ ] Lookup returns BookDto? and the null case is handled before Title is used
- [ ] BookDto is a record (value equality, with-expression); Create/Update DTOs have no Id
- [ ] No .Result or .Wait() anywhere; every caller awaits, up to the controller
- [ ] Desktop deadlock explained; ASP.NET Core starvation nuance stated honestly
- [ ] ConfigureAwait(false) only in library code; async void only for event handlers
- [ ] One CancellationToken from controller parameter through repository to EF Core
- [ ] OperationCanceledException is never swallowed or turned into null
- [ ] Found book gives 200 with BookDto JSON; missing book gives 404; empty list gives 200 []
- [ ] Compare generated code with practice/ before keeping it

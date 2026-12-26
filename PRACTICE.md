# Practice — Angular Routing, Lazy Loading & Guards (Angular 3)

Branch: `angular/angular3-angular-routing-lazy-loading-guards`

- [ ] Predict first (Angular3-P0): signed-out `/admin/loans`, then `/books/999` with API 404 — which chunks download, where does the guard send them, does Retry appear?
- [ ] Build the route table (P1, then P2) and compare with `practice/app.routes.ts`: redirect `pathMatch: 'full'`, wildcard `**` last, detail `loadComponent`, admin `loadChildren` + `canActivate`.
- [ ] In DevTools Network, verify the detail chunk downloads on first `/books/42` visit only, and the admin chunk on first `/admin` entry.
- [ ] Params as inputs (P3): `/books/abc` makes no API call; `/books/42` then `/books/43` updates the book; refresh on `/books?search=dune&page=2` keeps the view; changing page keeps search (`merge`).
- [ ] Guard (P4): signed-out `/admin/loans` lands on `/login?returnUrl=/admin/loans` and returns after sign-in; no loop on `/login`.
- [ ] Outcomes kept apart: allowed renders; guarded out redirects; detail `404` = not-found, **no Retry**; empty list `200 []` = "No books yet", not an error.
- [ ] Audit (P5): call the API directly without the UI — `401` unauthenticated, `403` signed in but not allowed. The guard is user experience, not security.
- [ ] Check for plain `href` internal navigation (full reload) and replace with `routerLink`.

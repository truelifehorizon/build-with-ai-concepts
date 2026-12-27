# Apps layout the workflow expects

- apps/api — .NET 11 API project (GET /api/books, BookDto id/title/authorId)
- apps/api.tests/LibraryApi.Tests.csproj — tests; references apps/api,
  so restoring/building/testing this project covers the API too
- apps/web — Angular app; package.json, committed package-lock.json,
  build output in apps/web/dist, unit tests run once with watch off
- .github/workflows/ci.yml — copy of practice/ci.yml

Branch protection on main: require a pull request, 1 approving review,
required status checks "API build and test" and "Web build and test"
(the exact job names), block force pushes.
Cache rule: cache downloads (npm cache keyed by package-lock.json),
never results. Artifact rule: web-dist is uploaded only after the web
tests pass; deploy that tested artifact later, do not rebuild it.

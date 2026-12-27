# CI with GitHub Actions: Tests and Builds on Every Change — Build with AI: Concepts (CICD 1)

Playlist: **cicd** · Branch: `cicd/cicd1-ci-with-github-actions`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

Canonical contract: `BookDto` is exactly `id`, `title`, `authorId` (camelCase, as returned by `GET /api/books`). Create/update send `title` + `authorId` only, no `id` (title required, max 200; authorId at least 1). Layout: `apps/api` (.NET 11), `apps/api.tests/LibraryApi.Tests.csproj`, `apps/web` (Angular, Node 24, committed `package-lock.json`). Copy `practice/ci.yml` to `.github/workflows/ci.yml`: push and pull_request to main, parallel `api`/`web` jobs on fresh `ubuntu-latest` runners, pinned checkout/setup-dotnet/setup-node, `npm ci` (never `npm install`), cache downloads only (npm cache keyed by the lock file), `web-dist` artifact uploaded only after web tests pass, `permissions: contents: read`, concurrency cancelling superseded pull request runs only. Protect main: require a pull request, 1 approving review, required checks `API build and test` and `Web build and test` (exact job names), block force pushes. No secrets, no deployment in this episode.

## Copy-paste AI prompts for your own project

### CICD1-P0 · Predict first (the on-screen prompt)
```text
Predict first: a pull request changes only the Angular book list. 1) In what order do the web job steps run: upload artifact, test, checkout, npm ci, setup-node, build? 2) If one unit test fails, which step goes red first, does the artifact upload, and can the pull request merge into protected main? 3) Write .github/workflows/ci.yml for apps/api and apps/web: on push and pull_request to main, permissions contents read, .NET 11 and Node 24 pinned, API restore, build and test, web npm ci, build and test with watch false, and upload web-dist. Explain each step.
```
Acceptance checks: web steps in order checkout, setup-node, npm ci, build, test, upload artifact; a failed unit test turns the test step red first, the upload step is skipped, and protected main blocks the merge; workflow matches the canonical ci.yml below, each step explained.

### CICD1-P1 · Design the pipeline first (design)
```text
Explain first, no code yet. Library app: apps/api (.NET 11 API; GET /api/books returns BookDto with exactly id, title, authorId), apps/api.tests, apps/web (Angular, Node 24, package-lock.json committed). Design CI with GitHub Actions: triggers, jobs, runner, pinned setup, exact installs, artifact, required checks, permissions, concurrency, with the reason and failure prevented for each choice. Wait for approval before writing YAML.
```
Acceptance checks: push and pull_request to main; two parallel jobs on fresh runners; checkout, setup-dotnet and setup-node pinned; npm ci not npm install; web-dist artifact; both job names as required checks; contents read; PR-only cancel-in-progress; reasons given, no YAML before approval.

### CICD1-P2 · Build the workflow (build)
```text
Context: library app, apps/api (.NET 11), apps/api.tests/LibraryApi.Tests.csproj, apps/web (Angular, Node 24, committed package-lock.json). Task: write .github/workflows/ci.yml exactly: name CI; on push and pull_request to main; permissions contents read; concurrency group per workflow and ref, cancel-in-progress only for pull requests; api job named API build and test on ubuntu-latest with actions/checkout@v4, actions/setup-dotnet@v4 with dotnet-version 11.0.x, then dotnet restore, dotnet build with --no-restore, dotnet test with --no-build, all on apps/api.tests/LibraryApi.Tests.csproj in Release configuration; web job named Web build and test on ubuntu-latest, working-directory apps/web, actions/checkout@v4, actions/setup-node@v4 with node-version 24, cache npm and cache-dependency-path apps/web/package-lock.json, then npm ci, npm run build, npm test -- --watch=false, then actions/upload-artifact@v4 named web-dist from apps/web/dist with if-no-files-found error. Explain each step. Acceptance checks: no npm install, no unpinned tool, no secret, no deploy step.
```
Acceptance checks: file matches the canonical ci.yml in this pack; job names exactly API build and test and Web build and test; cache downloads only; least-privilege permissions; no secrets, no deployment.

### CICD1-P3 · Branch protection and required checks (setup)
```text
Give me exact GitHub settings steps, no code: protect main in my library repository so merging requires a pull request, 1 approving review, and both required status checks named API build and test and Web build and test, with force pushes blocked. Tell me where each setting lives, what to select, and how to verify with a test pull request that a red check blocks merge and a green check allows it. Warn me about anything that could lock me out.
```
Acceptance checks: settings path named; both check names selected exactly as the job names; force pushes blocked; red-blocks and green-allows verification described; lockout risks flagged.

### CICD1-P4 · Audit the workflow (review)
```text
Review only, do not change code yet. Audit this CI workflow and branch settings for: (1) unpinned actions/tools; (2) npm install instead of npm ci or missing package-lock.json; (3) caching results, not just downloads; (4) tests needing a database, network, sleeps or random data; (5) permissions wider than contents read; (6) missing concurrency; (7) required checks not matching job names; (8) rebuilding instead of shipping tested web-dist. Quote each fault, explain the symptom, propose the smallest fix. Wait for my decision.
```
Acceptance checks: every fault quoted with symptom and smallest fix; pinning, exact install, cache scope, test determinism, permissions, concurrency, check names and artifact identity all checked; no code changed before approval.

### CICD1-P5 · Debug a red run (debug)
```text
My CI failed. Here is the failed step name and its log: (paste step and log). Tell me the first real error line, which earlier steps already passed, the exact command to reproduce it locally in the same folder, the most likely cause (uncommitted file, version mismatch, or local-only data), and the smallest fix. If it passes on rerun with no code change, explain why that is a flaky test to quarantine or repair, not a fix.
```
Acceptance checks: first red step and first error identified; local reproduction uses the identical command and folder; cause named before fix; rerun-pass treated as flaky, never as fixed.

## Worked example
A pull request changes only the Angular book list. The web job runs checkout, setup-node, `npm ci`, build, test, then upload artifact — in that order. If one unit test fails, the test step goes red first, the upload step is skipped so no `web-dist` artifact is produced, and protected main blocks the merge until the test is fixed and pushed again. If both jobs pass and review approves, merge is allowed. A test that fails then passes on rerun with no code change is flaky: quarantine or repair it, a rerun is not a fix.

Practice files: `practice/ci.yml` (copy to `.github/workflows/ci.yml`), `practice/book.dto.ts`, `practice/apps-layout.md` (hand-reviewed, not run in CI yet).

# CD to Azure with OIDC: Deploy Without Secrets — Build with AI: Concepts (CI/CD 2)

Playlist: **cicd** · Branch: `cicd/cicd2-cd-to-azure-with-oidc`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify. Placeholders only — no real provisioning or secrets in this branch.

Canonical contract: CD (Continuous Deployment) promotes the exact artifact CI (Continuous Integration) tested, never a rebuild. OIDC (OpenID Connect): GitHub signs a JWT (JSON Web Token) whose subject claim is `repo:YOUR_ORG/YOUR_REPO:environment:production`; Azure validates the signature and that exact claim, then issues a short-lived token. Deploy job: `environment: production`, permissions `contents: read` + `id-token: write`, concurrency group `production` with `cancel-in-progress: false`, `azure/login@v2` from vars (`AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID` — IDs are names, not secrets), no client secret or password anywhere. Contributor role on one resource group only; required reviewer; deployment branches main only. Library example: `GET /api/books` returns BookDto exactly `id`, `title`, `authorId`; create/update send `title` + `authorId`, no `id`; an empty list is `200 []` success, never 404. Smoke tests: `GET /health` 200, `GET /api/books` 200, home page 200 — on failure, roll back first.

## Copy-paste AI prompts for your own project

### CICD2-P0 · Predict first (the on-screen prompt)
```text
Predict first: our deploy uses OIDC with environment production. 1) The environment is renamed to prod, but Azure still expects production: which step fails, and why? 2) id-token: write is deleted: which step fails? 3) Someone adds a client secret to azure/login: what should you do, and why? Explain each answer, then show the corrected deploy.yml lines.
```
Acceptance checks: renamed environment breaks the exact subject claim at azure/login; missing id-token: write stops GitHub minting the identity token; an added client secret is removed, never stored; corrected lines show environment production and id-token: write with contents: read.

### CICD2-P1 · Explain the trust first (design)
```text
Explain first, no code yet. Library API /api/books, BookDto id, title, authorId; create/update title and authorId, no id. Deploying GitHub Actions to Azure with OIDC, no stored client secret: what claims GitHub signs, what Azure validates, the exact subject claim for environment production, variables (names) versus secrets, and where least privilege applies. Wait for approval.
```
Acceptance checks: signed JWT claims named; signature plus exact subject validation; subject repo:OWNER/REPO:environment:production form; IDs as variables, no client secret; Contributor on one resource group only.

### CICD2-P2 · Build the deploy workflow (build)
```text
Context: GitHub Actions, .NET API plus Angular build, library example, placeholder names and IDs. Write .github/workflows/deploy.yml: build-and-test job uploading api-package and web-dist, deploy job needing it. Triggers: workflow_dispatch and push to main. Deploy job: environment production, permissions contents: read plus id-token: write, concurrency group production, cancel-in-progress: false, download both artifacts (no rebuild), azure/login@v2 from vars AZURE_CLIENT_ID, AZURE_TENANT_ID, AZURE_SUBSCRIPTION_ID, deploy API to App Service and web to Static Web Apps (placeholder names), smoke-test GET /health, GET /api/books and home page expecting 200. Explain each block. Acceptance checks: no client secret or password anywhere, no rebuild in the deploy job, empty books list treated as 200 success.
```
Acceptance checks: triggers, environment, least-privilege permissions and concurrency exact; artifacts promoted, not rebuilt; azure/login from vars only; placeholders labelled; smoke tests expect 200, empty list is success.

### CICD2-P3 · Set up the Azure trust (setup)
```text
List exact Azure steps, placeholders only, run no provisioning for me: app registration, federated credential for GitHub Actions (YOUR_ORG, YOUR_REPO, environment production), expected subject claim, Contributor on one resource group only. Which three IDs go into GitHub environment variables? Flag any step creating or storing a client secret.
```
Acceptance checks: federated credential subject exact; Contributor scoped to one resource group; three IDs copied as variables; any secret-creating step flagged and refused.

### CICD2-P4 · Audit the pipeline (review)
```text
Review only, do not change code yet. Check for: (1) stored client secret or password; (2) missing id-token: write or permissions beyond contents: read; (3) subject claim not exactly repository plus environment production; (4) role wider than one resource group; (5) rebuilding instead of downloading the tested artifact; (6) no required reviewer, or branches wider than main; (7) no concurrency guard, or cancel-in-progress true; (8) no smoke tests, or empty GET /api/books treated as failure, not 200. Quote each fault, explain the symptom, propose the smallest fix. Wait for my decision.
```
Acceptance checks: every fault quoted with symptom and smallest fix; secret storage, permissions, claim, role scope, rebuild, approval, concurrency and smoke tests all checked; no code changed before approval.

### CICD2-P5 · Diagnose a failed deploy (debug)
```text
My deploy failed; I will paste the failing log, secrets removed. Diagnose in order, naming the layer: token request (id-token: write), Azure trust (subject character for character), authorization (403, role on resource group), app itself (500, app settings). Cite log evidence per layer, smallest fix. Never ask for a secret; flag any in my log.
```
Acceptance checks: layer identified from log evidence in order; smallest fix given; no secret values requested or printed.

## Worked example
A push to main runs build-and-test, uploads `api-package` and `web-dist`, then the deploy job waits for the production reviewer. On approval GitHub mints the identity token (subject `repo:YOUR_ORG/YOUR_REPO:environment:production`), `azure/login@v2` exchanges it using only the three ID variables, the tested artifacts deploy to App Service (placeholder `YOUR_API_APP_NAME`) and Static Web Apps (placeholder `YOUR_SWA_NAME`) as one version, and smoke tests return 200 for `/health`, `/api/books` (a JSON list of BookDto, or `[]` when empty) and `/`. Rename the environment to `prod` and login fails on the subject claim before anything deploys; delete `id-token: write` and no token can be minted.

Practice files: `practice/deploy.yml`, `practice/smoke-test.sh` (hand-reviewed, placeholders only, not run against real Azure).

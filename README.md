# Environments, Secrets, Slots and Rollback — Build with AI: Concepts (CI/CD 3)

Playlist: **cicd** · Branch: `cicd/cicd3-environments-secrets-rollback`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify. Placeholders only — no real secrets, nothing provisioned.

Canonical contract: `BookDto` is exactly `id`, `title`, `authorId` (camelCase, as returned by `GET /api/books`); create/update send `title` + `authorId` only, no `id`. Build once and promote the same artifact; settings differ per environment (API URL, connection string, CORS origin, feature flags). Variables hold names, environment secrets hold keys, Azure app settings hold runtime values, Angular config is public. Production needs a required reviewer and main only; deploy to the staging slot, smoke test, then swap; swap back is rollback. `/health` checks the database; logs are structured with a correlation ID and never contain secrets.

## Copy-paste AI prompts for your own project

### CICD3-P0 · Predict first (the on-screen prompt)
```text
Predict first: 1) A secret key is placed in Angular environment config and shipped to browsers. Who can read it, and what do you do first? 2) The production smoke test fails right after a slot swap. What is the fastest safe rollback? 3) A new feature is deployed behind a flag that is off. Is it released? Explain each answer in plain language.
```
Acceptance checks: anyone can read browser-shipped config, so rotate that secret first and move it server-side; swap the slots back (or redeploy the previous artifact) before investigating; deployed behind an off flag is not released until the flag is enabled.

### CICD3-P1 · Place every setting (design)
```text
Explain first, no code yet. Library API at /api/books returning BookDto (exactly id, title, authorId), Angular front end, GitHub Actions deploying to Azure staging and production. For each value say where it lives and why: API URL per environment, database connection string, CORS allowed origin, feature flag, Azure client ID for OIDC deploy identity, and a third-party API key the browser must never see. Use placeholders only, never invent a real secret. Wait for approval before code.
```
Acceptance checks: URLs and client ID as variables, connection string and API key as environment secrets or app settings, CORS origin and flag per environment, nothing secret in Angular config, placeholders only.

### CICD3-P2 · Build the gated deploy workflow (build)
```text
Context: GitHub Actions, one tested artifact named books-api, Azure App Service with a staging slot, OIDC login with placeholder variable names. Task: write the production deploy workflow YAML. It runs only from the main branch, names environment production so required reviewers approve first, uses a production concurrency group that never cancels a running deploy, downloads the tested artifact instead of rebuilding, deploys to the staging slot, smoke tests the slot /health endpoint, and only then swaps slots. Explain each block. Acceptance checks: no secret values in YAML, secrets referenced from the environment, no rebuild step, swap happens after the smoke test.
```
Acceptance checks: main-only condition, environment production, concurrency with cancel-in-progress false, artifact download, slot deploy, smoke test before swap, placeholders only.

### CICD3-P3 · Rollback and migration runbook (build)
```text
Write a one-page rollback runbook for my library API on Azure with deployment slots. Cover: smoke test fails after swap, error rate rises after release, a database migration went wrong, and a secret leaked. For each: first action, exact rollback step (swap back, previous artifact, tested restore or point-in-time), what data could be lost, and who to notify. Include the expand-then-contract rule for schema changes and the rotate-first rule for leaked secrets. Placeholders only.
```
Acceptance checks: swap back first for smoke failure, previous artifact with no rebuild, honest data-loss notes, expand-then-contract, rotate first on leak, named notification step.

### CICD3-P4 · Health, logs and alerts (build)
```text
Context: .NET API for /api/books, BookDto is exactly id, title, authorId. Task: add a /health endpoint that checks the database and returns Healthy or Unhealthy with no connection details, structured logging with a correlation ID on every request, and an alert plan for error rate, latency and uptime. State what must never be logged. Explain first, wait for approval, then code. Acceptance checks: health fails when the database is down, no secrets or tokens in logs, alerts fire on user symptoms and are tested in staging.
```
Acceptance checks: real dependency check with 200 Healthy and 503 Unhealthy, correlation ID everywhere, never-log list, symptom alerts tested in staging.

### CICD3-P5 · Audit environments and secrets (review)
```text
Review only, do not change code yet. Check my workflow and settings for: (1) secrets in git, code, Angular config or logs; (2) production secrets available to staging jobs; (3) no required reviewer or branch restriction on production; (4) two production deploys able to race; (5) rebuild for production instead of promoting the tested artifact; (6) migrations at app startup or without backup and SQL review; (7) rollback that needs a rebuild, or an untested restore; (8) health endpoint that checks nothing, logs with no alerts, forgotten feature flags. Quote each fault, explain the risk, propose the smallest fix. Wait for my decision.
```
Acceptance checks: every fault quoted with risk and smallest fix; secrets, approvals, concurrency, artifact promotion, migrations, rollback, health, alerts and flags all checked; no code changed before approval.

## Worked example
The tested `books-api` artifact deploys to the staging slot, `GET /health` on the slot returns `200` Healthy, slots swap, and production serves the new version while the old version waits in the staging slot. If the post-swap smoke test fails, swapping back restores the old version in minutes with no rebuild. A secret found in Angular config is readable by anyone, so it is rotated first and moved server-side. A feature deployed behind an off flag is deployed, not released.

Practice files: `practice/settings.example.md`, `practice/deploy-production.yml`, `practice/HealthChecks.cs`, `practice/rollback-checklist.md` (hand-reviewed, not compiled or run in CI yet; placeholders only).

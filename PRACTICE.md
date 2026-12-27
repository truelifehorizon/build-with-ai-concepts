# Practice — Environments, Secrets, Slots and Rollback — Build with AI: Concepts (CI/CD 3)

Branch: `cicd/cicd3-environments-secrets-rollback`

- [ ] Predict first: who can read a secret in Angular config and what you do first; fastest safe rollback after a failed post-swap smoke test; deployed behind an off flag — released or not
- [ ] Run the predict-first prompt (CICD3-P0 in README.md) and compare each answer
- [ ] Compare generated YAML and settings with `practice/` (`settings.example.md`, `deploy-production.yml`, `HealthChecks.cs`, `rollback-checklist.md`)
- [ ] Verify placement: variables for names, environment secrets for keys, app settings at runtime, nothing secret in Angular config, placeholders only
- [ ] Verify the gate: production environment has a required reviewer and main-only branches; concurrency never cancels a running deploy; the tested artifact is promoted, never rebuilt
- [ ] Verify the swap path: deploy to staging slot, smoke test /health, swap, and swap back as rollback; sticky slot settings identified
- [ ] Audit with CICD3-P5: secrets, approvals, concurrency, migrations, rollback, health, alerts, forgotten flags

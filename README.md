# Environments, Secrets & Rollback — Build with AI: Concepts

Playlist: **cicd** · Branch: `cicd/cicd3-environments-secrets-rollback`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

## Learner prompts (copy-paste)
**Prompt 1:**
> Review my deploy workflow and list: which values must be secrets vs vars, how rollback redeploys the previous artifact, what the /health endpoint should check, and which alerts to add. Explain each answer in plain language.

**Prompt 2:**
> Write a rollback runbook for my Azure app: redeploy previous artifact, smoke test, when to restore the database, and who to notify. Keep it to one page.

**Prompt 3:**
> Design structured logging and alerts for my .NET API: correlation ID per request, what never to log, health checks, and alert thresholds for error rate and latency.


## Worked example
`GET /api/books/1` → `200` + BookDto JSON · missing id → `404` · empty list → `200 []` (never 404).

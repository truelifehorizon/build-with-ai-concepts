# CD to Azure with OIDC — Build with AI: Concepts

Playlist: **cicd** · Branch: `cicd/cicd2-cd-to-azure-with-oidc`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

## Learner prompts (copy-paste)
**Prompt 1:**
> Write a GitHub Actions deploy workflow using OIDC: workflow_dispatch only, id-token write permission, azure/login with client, tenant and subscription IDs from vars, environment production, then deploy and smoke test /health. Explain each step.

**Prompt 2:**
> List the exact Azure steps to create a federated credential trusting GitHub repo OWNER/REPO and environment production, with Contributor on one resource group only. Flag anything that would store a secret.

**Prompt 3:**
> My azure/login step fails with this error (paste error). Check in order: id-token permission, federated credential claim, role assignment. Tell me which one and how to verify.


## Worked example
`GET /api/books/1` → `200` + BookDto JSON · missing id → `404` · empty list → `200 []` (never 404).

# Practice — CD to Azure with OIDC: Deploy Without Secrets — Build with AI: Concepts (CI/CD 2)

Branch: `cicd/cicd2-cd-to-azure-with-oidc`

- [ ] Predict first: write down which step fails if the environment is renamed to prod, if `id-token: write` is deleted, and what to do if a client secret is added — before running the on-screen prompt
- [ ] Run the predict-first prompt (CICD2-P0 in README.md) and compare each answer
- [ ] Compare generated workflow with `practice/deploy.yml`: triggers, `environment: production`, permissions `contents: read` + `id-token: write`, concurrency `production` / `cancel-in-progress: false`
- [ ] Verify no stored secret: search the workflow for client secret / password — `azure/login@v2` uses only the three ID variables, and the Static Web Apps token is fetched at run time and masked
- [ ] Verify promotion, not rebuild: deploy job downloads `api-package` and `web-dist` from the tested run
- [ ] Check the Azure side on paper (placeholders): federated credential subject `repo:YOUR_ORG/YOUR_REPO:environment:production`, Contributor on one resource group only
- [ ] Check GitHub environment on paper: required reviewer, deployment branches main only, IDs in variables
- [ ] Run `practice/smoke-test.sh` against a placeholder/local origin and confirm `/health`, `/api/books` (empty `[]` is 200 success, never 404) and `/` checks
- [ ] Audit with CICD2-P4 and diagnose a sample failure with CICD2-P5, secret values removed

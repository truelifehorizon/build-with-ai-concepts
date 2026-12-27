# Practice — CI with GitHub Actions — Build with AI: Concepts (CICD 1)

Branch: `cicd/cicd1-ci-with-github-actions`

- [ ] Predict first: write the web job step order (scrambled in the prompt) and what a failed unit test blocks, before running the on-screen prompt
- [ ] Run the predict-first prompt (CICD1-P0 in README.md) and compare order and outcome line by line
- [ ] Compare the generated workflow with `practice/ci.yml`; copy it to `.github/workflows/ci.yml` in your own repository
- [ ] Verify the contract: BookDto is exactly `id` / `title` / `authorId`; create/update carry `title` + `authorId`, no `id`; layout matches `practice/apps-layout.md`
- [ ] Verify pinning and exactness: checkout@v4, setup-dotnet .NET 11.0.x, setup-node Node 24, `npm ci` with committed `package-lock.json`, cache downloads only
- [ ] Verify protection: main requires a pull request, 1 approval, both required checks (`API build and test`, `Web build and test`), force pushes blocked; a red check blocks merge, green allows it
- [ ] Verify failure reading: first red step, first error, reproduce with the identical command locally; treat rerun-pass as flaky, not fixed
- [ ] Audit with CICD1-P4: unpinned tools, npm install, result caching, nondeterministic tests, wide permissions, missing concurrency, check-name mismatch, rebuilt artifact

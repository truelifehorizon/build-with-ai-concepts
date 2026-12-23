# CI with GitHub Actions — Build with AI: Concepts

Playlist: **cicd** · Branch: `cicd/cicd1-ci-with-github-actions`

Watch the video, try the prompts below with your AI tool, compare with `practice/`, then verify.

## Learner prompts (copy-paste)
**Prompt 1:**
> Write a GitHub Actions workflow at .github/workflows/ci.yml that runs on push and pull request: set up .NET 11 and Node 24, build and test apps/api and apps/web, and upload the web build as an artifact. Explain each step.

**Prompt 2:**
> Review this CI workflow. List every place a version is unpinned, a cache could hide a failure, or a test could be flaky. Suggest fixes with reasons.

**Prompt 3:**
> My CI failed at this step with this log (paste log). Tell me the first real error, how to reproduce it locally with the same command, and the smallest fix.


## Worked example
`GET /api/books/1` → `200` + BookDto JSON · missing id → `404` · empty list → `200 []` (never 404).

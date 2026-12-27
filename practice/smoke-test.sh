# smoke-test.sh — same checks, runnable by hand. Placeholder origin.
# GET /health 200, GET /api/books 200 (empty [] is success, never 404),
# home page 200. Any failure: roll back first, investigate second.
set -euo pipefail
BASE="${1:?usage: smoke-test.sh https://YOUR_SITE}"
curl --fail --silent --show-error "$BASE/health"
echo
curl --fail --silent --show-error "$BASE/api/books"
echo
curl --fail --silent --show-error "$BASE/" > /dev/null
echo "Smoke tests passed for $BASE"

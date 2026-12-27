# Rollback checklist — rehearse in staging

1. Smoke test fails after the slot swap: swap back immediately, then
   investigate away from users.
2. Error rate or latency rises after release: swap back, or redeploy
   the previous known-good artifact. No rebuild, no hot fix under
   pressure, no editing files on the server.
3. Data issue: stop writes if needed, use the tested restore or
   point-in-time recovery, and state what writes may be lost. Some
   changes (dropping a column) are irreversible — expand, then contract.
4. Secret leaked: rotate first — create the new value, update the
   environment secret and app setting, restart or redeploy, revoke the
   old value — then investigate.
5. Feature misbehaves behind a flag: turn the flag off first; remove
   the flag once the feature is settled.
6. Announce recovery, finish the release notes, write the cause down.

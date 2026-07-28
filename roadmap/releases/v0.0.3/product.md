# v0.0.3 Product

## What this release adds

- a dogfood result header on run detail that shows change context, integrated environment, dogfood goal, status, and latest Report time
- a release-decision panel that asks whether the product change can release
- Report answers optimized for the configured dogfood Report questions from setup
- Evidence Bundle readiness for screenshots, logs, browser trace, final Report, and expected artifacts
- explicit blocked and incomplete-result states when the run cannot produce trustworthy release evidence
- retry guidance when the environment, auth context, runtime, or evidence capture failed
- a direct path back to the v0.0.1 command center with the dogfood run's attention state updated

## Dogfooding workflow

After v0.0.2 starts a dogfood run, the QA lead needs the result surface to answer:

- did the run target the intended product change?
- did it use the intended integrated environment?
- did the agent execute the right user journey?
- did the Report answer the release-confidence questions?
- is the Evidence Bundle complete enough to trust the Report?
- can we release, block, make an exception, or retry?

The client should make those answers visible before the team makes a release decision.

## Release decision states

Use a client-facing dogfood result state derived from existing run, evidence, comparison, trace, artifact, and review fields:

- `ready_for_decision` when the Report and required evidence are present and no human decision exists
- `blocked_before_report` when the run could not start or could not produce a Report
- `evidence_incomplete` when the Report exists but required evidence is missing
- `needs_retry` when the failure is likely environmental, auth-related, timed out, or runtime-related
- `released_or_accepted` when a human pass or exception decision is recorded
- `blocked_release` when a human blocks the change

## What this release still avoids

- automatic PR comment posting
- organization approval policy
- multi-flow summaries for one change
- backend-only state machines hidden from the client
- pretending missing evidence is a pass
- replacing the full run detail evidence sections
- making MCP the primary human review UI

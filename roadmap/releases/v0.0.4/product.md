# v0.0.4 Product

## What this release adds

- a dogfood change coverage board that lists meaningful product changes needing release-confidence evidence
- a coverage state for each change: `needs_run`, `running`, `ready_for_decision`, `blocked`, `stale`, or `accepted`
- visible change context for manual checks, pull requests, branch pairs, or release candidates without forcing a one-PR model
- a compact integrated-environment summary showing the target URL, environment family, and missing-env reason when unresolved
- a flow-goal summary showing the target URL plus natural-language goal and Report questions expected for the change
- one-click start, retry, or open-result actions that preserve change context into the run setup and result surfaces
- a release coverage summary that answers how many changes are untested, running, blocked, ready, or accepted

## Dogfooding workflow

After v0.0.3, the team can review a single dogfood run.
For real dogfooding, the team must also answer:

- which meaningful product changes need dogfood evidence before release?
- does each change have an integrated environment?
- does each change have a clear user journey goal?
- is the latest Report current enough for the change?
- which changes are blocked because the environment, auth context, runtime, or evidence capture is missing?
- what must be started or retried before the release decision?

v0.0.4 turns those questions into a client-visible coverage workflow.

## Coverage states

Use a client-facing coverage state derived from change context, latest linked run, environment resolution, flow-goal configuration, evidence freshness, and human review fields:

- `needs_run` when the change has no current dogfood run
- `running` when the latest dogfood run is active
- `ready_for_decision` when the latest Report and required evidence are present and no human decision exists
- `blocked` when environment, auth context, runtime, trace, Report, or Evidence Bundle capture prevents trustworthy evidence
- `stale` when the latest Report predates the current change context or no longer matches the configured environment or flow goal
- `accepted` when a human pass or exception decision has been recorded for the current change context

## What this release still avoids

- automatic release approval
- organization-wide policy enforcement
- multi-repository release governance
- making GitHub the only change source
- hiding missing environments behind generic empty states
- replacing v0.0.3's run result surface
- running multiple flows per change unless the existing data already supports it

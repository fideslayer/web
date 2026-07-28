# v0.0.1 Product

## What this release adds

- a review command center as the default client landing view
- triage groups for runs that need human attention, active monitoring, clean passes, and archived history
- compact run cards that show status, confidence, agent score, comparison verdict, trace availability, Evidence Bundle readiness, and review state
- a first-class review queue so QA leads can move from "what needs attention?" to "approve, block, or investigate" without opening every run manually
- direct deep links from each card to the existing run detail page for Reports, timelines, traces, artifacts, logs, and human review notes

## Operator workflow

The QA lead opens the client and starts from a prioritized queue instead of a blank or chronological run list.
The client should make the next action obvious:

- active runs show runtime status and stop controls when available
- blocked, failed, regressed, degraded, or inconclusive runs rise to the top of the review queue
- completed runs with clean evidence and no review decision appear as ready for review
- reviewed runs move out of the attention queue but remain reachable through filters and direct links

## Review states

The client owns presentation of review state, not the underlying run lifecycle.
Use the existing run status, comparison, trace, artifact summary, and human review fields to derive a client-side attention state:

- `needs_review` for done runs that have no human decision
- `needs_investigation` for blocked, failed, regressed, degraded, partial, or inconclusive evidence
- `monitoring` for initializing or running work
- `reviewed` for pass or exception decisions
- `archived` for runs the reviewer intentionally moved out of the active queue

## What this release still avoids

- changing the client roadmap version when the system roadmap advances
- new backend workflow engines
- organization-level dashboards
- release trains, deployment calendars, or approval policy
- editing flows after creation
- replacing the detailed run page
- exposing raw traces or storage credentials directly in the queue
- making MCP the primary human UI

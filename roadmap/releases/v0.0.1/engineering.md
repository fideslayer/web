# v0.0.1 Engineering

## What changes in the web app

- add a command-center route or home state to the web app
- add reusable run triage components that summarize the evidence already shown in run detail sections
- keep current flow creation, rerun, archive, stop, and human review API calls intact
- load evidence summaries only for runs that are visible or high priority so the client does not poll every archived run forever

## Implementation delta

Client components:

- `ReviewCommandCenter` for the landing view
- `RunAttentionGroup` for grouped queues
- `RunTriageCard` for compact run summaries
- `deriveRunAttentionState` as a pure helper that maps run and evidence fields into the client attention state

Data and API behavior:

- keep `api.listFlows`, `api.listRuns`, `api.getEvidence`, and `api.review` as the first integration points
- prefer a later evidence-summary endpoint only if the client starts fetching too many full logs or artifact lists
- do not add queue membership fields to the run model in this release
- keep polling behavior targeted to active runs and visible queue cards

Suggested attention-state inputs:

- `run.status`
- `run.review_decision`
- `run.archived_at`
- `run.confidence`
- `run.agent_result`
- `evidence.comparison.verdict`
- `evidence.comparison.comparison_status`
- `evidence.trace.trace_status`
- `evidence.artifact_summary`
- `evidence.parent_review.verdict`

## UI validation

Add Storybook stories for:

- empty command center
- active runs in monitoring state
- blocked or failed runs in investigation state
- done runs with no review decision yet
- reviewed and archived runs collapsed behind filters
- degraded evidence where the card explains what is missing

Add or update browser validation for:

- landing on the command center
- selecting a card opens the existing run detail route
- recording a review decision removes the run from the attention queue
- archived runs stay hidden until the archived filter is enabled

## Failure behavior

- if an evidence summary fails to load for a card, keep the run visible with a degraded evidence badge
- if review submission fails, keep the card in place and show the API error
- if polling finds that a run moved from running to done or failed, update the attention group without losing the selected detail route

## Non-goals

- updating the system roadmap version number
- new backend queue tables
- server-side priority scoring
- cross-project analytics
- organization routing, ownership, or assignment
- modifying the centralized MCP service
- storing client-derived attention state as product state

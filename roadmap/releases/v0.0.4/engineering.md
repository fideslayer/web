# v0.0.4 Engineering

## What changes in the web app

- add a dogfood change coverage view above the existing run-focused review flow
- derive per-change coverage state from change context, latest run, environment, flow goal, evidence, and review fields
- add start, retry, and open-result actions that route into existing dogfood run setup and result surfaces
- render unresolved environment, missing auth, stale Report, and no-run states explicitly
- keep the existing command center and run result surface available as focused views

## Implementation delta

Client components:

- `DogfoodChangeCoverageBoard` for the release-level coverage view
- `ReleaseCoverageSummary` for counts by coverage state
- `DogfoodChangeRow` for change context, coverage state, latest run, and primary action
- `DogfoodChangeDetailDrawer` for environment, flow goal, Report questions, evidence requirements, and latest run metadata
- `BlockedCoverageState` for missing environment, missing auth, stale Report, no run, and failed evidence capture
- `CoverageStateBadge` for the derived coverage state

Client helpers:

- `deriveChangeCoverageState` from change context, run, environment, evidence, and review fields
- `deriveEvidenceFreshness` to detect stale Reports for the current change context
- `deriveCoveragePrimaryAction` for start, retry, open result, or no action
- `serializeDogfoodRunSeed` to preserve change context into run setup and retry flows

Data and API behavior:

- prefer existing product API fields for runs, evidence, review decisions, and change context
- if a structured change endpoint is not available, project an initial change list from dogfood run metadata and manual run seeds
- do not persist client-only coverage state as an authoritative backend field in this release
- fail visibly when environment URL, auth context, flow goal, or latest Report is missing

## UI validation

Add Storybook stories for:

- no changes configured
- one change needing a run
- active run in progress
- ready-for-decision Report
- blocked missing environment
- blocked missing auth context
- stale Report after change context updates
- accepted change with human pass decision
- exception accepted with required note visible

Add or update browser validation for:

- opening the dogfood change coverage board
- seeing summary counts match visible rows
- opening a change detail drawer
- starting a dogfood run from a change that needs coverage
- retrying a stale or blocked change while preserving context
- opening the v0.0.3 result surface from a ready row
- seeing missing environment and missing auth reasons instead of empty state
- refreshing coverage after review decision changes

## Failure behavior

- no linked run shows `needs_run` with a start action
- missing environment shows `blocked` and disables start until the target URL is resolved or provided
- missing auth context shows `blocked` when the selected flow requires login
- stale Report shows `stale` with a retry action
- review API failures keep the row state unchanged and expose the error in the drawer
- incomplete evidence links to the result surface rather than hiding the run

## Non-goals

- backend release-policy engine
- automated GitHub check management
- multi-repo release dashboards
- multi-flow fanout
- long-term analytics
- replacing the dogfood result page

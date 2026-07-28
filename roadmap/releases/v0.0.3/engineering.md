# v0.0.3 Engineering

## What changes in the web app

- add a dogfood result surface to the top of the selected run detail view
- derive a client-facing dogfood result state from existing evidence fields
- add a release-decision panel for pass, block, exception, and retry guidance
- render Report answers against configured dogfood Report questions where available
- render Evidence Bundle readiness and missing-evidence reasons before raw artifacts and logs
- keep existing run detail sections available below the dogfood result summary

## Implementation delta

Client components:

- `DogfoodResultHeader` for change context, environment, goal, status, and Report timestamp
- `ReleaseDecisionPanel` for release, block, exception, retry, and required notes
- `DogfoodReportAnswers` for configured question-and-answer review
- `EvidenceBundleChecklist` for screenshots, logs, trace, Report, and expected artifacts
- `BlockedDogfoodResult` for no Report, missing environment, missing auth, timeout, runtime failure, and incomplete evidence
- `DogfoodResultStateBadge` for the derived client state

Client helpers:

- `deriveDogfoodResultState` from run and evidence fields
- `deriveEvidenceReadiness` from artifact summary, trace status, Report presence, and missing reasons
- `deriveRetryGuidance` from blocked bucket, runtime failure, trace status, and evidence status
- `requiresReleaseDecisionNote` for block and exception decisions

Data and API behavior:

- keep `api.getEvidence`, `api.review`, and existing archive, stop, and start-run paths as the first integration points
- do not add dogfood result state to persisted run data in this release
- do not hide missing fields; show degraded or unknown state when evidence is incomplete
- keep review decisions persisted through the existing review API

## UI validation

Add Storybook stories for:

- ready-for-decision dogfood result
- blocked before Report
- runtime failed with retry guidance
- Report present but Evidence Bundle incomplete
- missing trace with visible missing reason
- pass decision recorded
- block decision requiring a note
- exception decision requiring a note

Add or update browser validation for:

- opening a dogfood run from the command center
- seeing the dogfood result header before raw evidence sections
- seeing Report answers mapped to configured questions
- seeing Evidence Bundle readiness and missing reasons
- recording pass, block, and exception decisions
- failing validation when block or exception has no note
- seeing retry guidance for blocked, failed, timed-out, or incomplete runs

## Failure behavior

- no Report shows an explicit blocked or failed result state
- missing evidence keeps the run visible and marks release readiness as incomplete
- missing trace shows its reason instead of hiding the trace row
- review submission failures keep the decision panel editable and show the API error
- retry actions should preserve the original dogfood context when starting a new run is supported

## Non-goals

- backend dogfood state persistence
- automatic PR comment posting
- multi-flow summaries
- organization policy setup
- replacing the review command center
- replacing raw evidence sections
- broad analytics dashboards

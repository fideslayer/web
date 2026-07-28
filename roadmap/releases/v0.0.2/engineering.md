# v0.0.2 Engineering

## What changes in the web app

- replace the single raw `FlowForm` layout with dogfooding-first setup
- keep the same flow creation and run start API calls as the first implementation path
- extract client-side parsing and validation helpers from the component
- add a pre-run dogfood preview component that renders from local form state before submission
- keep the review command center or selected run detail route as the destination after starting a run

## Implementation delta

Client components:

- `DogfoodRunSetupPage` for the full New Run route
- `ChangeContextSetup` for PR, branch, release candidate, or manual-check context
- `IntegratedEnvironmentSetup` for target URL and auth-readiness hints
- `DogfoodFlowGoalSetup` for the plain-language user journey
- `DogfoodReportContractSetup` for Report questions and evidence requirements
- `PreRunDogfoodPreview` for the final review before submission
- `DogfoodSetupActions` for edit, cancel, and start actions

Client helpers:

- `parseChangeContext` for PR, branch, release candidate, or manual-check input
- `parseReportQuestions` for structured Report questions
- `parseEvidenceRequirements` for expected screenshots, logs, trace, Report, and artifacts
- `deriveDogfoodPreview` for the human-readable summary
- `redactSetupPreview` for sensitive hints shown in the preview

Data and API behavior:

- keep `api.createFlow` and `api.startRun` as the first integration points
- require integrated environment URL and goal before submission
- submit only fields supported by the existing flow API
- encode unsupported-but-needed dogfood context into existing metadata or Report template fields only if the backend has no first-class field yet
- do not persist local draft state server-side in this release

## UI validation

Add Storybook stories for:

- manual dogfood setup with target URL and goal
- PR-context dogfood setup
- missing integrated environment URL
- private environment with sensitive auth hints
- Report questions and evidence requirements filled in
- preview with redacted hints
- failed flow creation while preserving local form state
- failed run start after flow creation succeeds

Add or update browser validation for:

- opening the New Run route from the command center
- creating a manual dogfood run with integrated environment URL and goal
- entering change context without requiring a PR-only shape
- entering auth hints without exposing them in the preview
- previewing the dogfood run before starting
- starting a run and landing in the expected review surface

## Failure behavior

- missing integrated environment URL blocks before API submission
- missing goal blocks before API submission
- missing auth context for a private environment gets a clear blocked-before-run message
- malformed Report questions show a field-level error, not a raw JSON exception
- auth or environment hints are never printed back in full once marked sensitive
- failed flow creation keeps the user's local form state intact
- failed run start clearly distinguishes "flow saved" from "run did not start"

## Non-goals

- backend draft flow storage
- editing saved flows
- automatic PR trigger setup
- automatic integrated environment discovery
- multiple-flow orchestration
- organization policy setup
- replacing the review command center
- building a generic test-management authoring tool

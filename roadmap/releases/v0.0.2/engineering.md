# v0.0.2 Engineering

## What changes in the web app

- add a dogfood run setup page before runtime starts
- collect change context, integrated environment, agent mission, Report questions, evidence requirements, auth hints, and optional agent count
- validate required setup fields before creating a flow or starting a run
- build a flow seed that carries Report questions and evidence requirements into the existing API
- show a pre-run preview with sensitive auth hints redacted when requested
- route back to the review command center after the run starts

## Implementation delta

Client components:

- `DogfoodRunSetupPage` for the full setup workflow
- `ChangeContextSetup` for manual checks, pull requests, branches, and release candidates
- `IntegratedEnvironmentSetup` for target URL, private-environment flag, auth hints, and redaction preference
- `DogfoodFlowGoalSetup` for the natural-language agent mission and bounded agent count
- `DogfoodReportContractSetup` for Report questions and Evidence Bundle requirements
- `PreRunDogfoodPreview` for confirmation before runtime starts

Client helpers:

- `validateDogfoodSetup` for required target URL, goal, private-environment auth hints, and agent-count bounds
- `deriveDogfoodPreview` for readable setup summary
- `buildDogfoodFlow` for creating a flow with dogfood Report template fields
- auth preview redaction so sensitive context is acknowledged but not printed

Data and API behavior:

- use the existing `api.createFlow` path to create the configured dogfood flow
- use the existing `api.startRun` path to start runtime from the flow
- put Report questions and evidence requirements in the flow's Report template when supported
- do not add a separate dogfood-run persistence model in this release
- fail visibly before runtime starts when required setup inputs are missing

## UI validation

Add Storybook stories for:

- empty setup
- minimal public environment with target URL and goal
- private environment missing auth hints
- private environment with redacted auth hints
- pull-request change context
- release-candidate change context
- custom Report questions and Evidence Bundle requirements
- invalid agent count

Add or update browser validation for:

- start disabled or rejected when integrated environment URL is missing
- start rejected when dogfood goal is missing
- private environment requires auth/access hints
- sensitive auth hints are redacted in preview
- custom Report questions appear in the pre-run preview
- evidence requirements appear in the pre-run preview
- successful start creates a flow and run through the existing API path
- after start, the run appears in the command center

## Failure behavior

- missing target URL fails before `createFlow`
- missing goal fails before `createFlow`
- private environment without auth hints fails before `createFlow`
- invalid agent count fails before `createFlow`
- `createFlow` or `startRun` API errors remain visible on the setup page
- successful start clears setup state after the command center receives the run

## Non-goals

- automatic environment discovery
- automatic PR webhook setup
- release coverage board
- long-term flow library management
- organization policy controls
- replacing the command center

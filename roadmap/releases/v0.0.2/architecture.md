# v0.0.2 Architecture

## What changes from v0.0.1

- keep the command center as the place the QA lead returns after a run starts
- add a dogfood run setup flow before runtime starts
- require the smallest viable run contract: integrated environment URL plus natural-language goal
- attach optional change context, auth/environment hints, Report questions, and evidence requirements to the flow seed
- use the existing product API to create a flow and start a run

## Mermaid overview

```mermaid
flowchart TB
  Lead[Release owner]

  subgraph Web[Browser client]
    Setup[Dogfood run<br/>setup]
    Preview[Pre-run<br/>preview]
    Command[Review command<br/>center]
  end

  subgraph SetupSections[Setup sections]
    Change[Change context]
    Env[Integrated<br/>environment]
    Goal[Agent mission]
    Contract[Report contract]
  end

  subgraph API[Existing product API boundary]
    Flow[Create flow]
    Run[Start run]
  end

  Lead --> Setup
  Setup --> Change
  Setup --> Env
  Setup --> Goal
  Setup --> Contract
  Change --> Preview
  Env --> Preview
  Goal --> Preview
  Contract --> Preview
  Preview --> Flow
  Flow --> Run
  Run --> Command
```

## ASCII change map

The wanted change is to move from viewing existing runs to starting a dogfood-ready run with enough context to produce a useful Report.

```text
Current client shape after v0.0.1

  +---------------------------------------------------+
  | Review command center                             |
  | shows existing runs needing attention             |
  +---------------------------------------------------+

Wanted v0.0.2 shape

  +---------------------------------------------------+
  | Dogfood run setup                                 |
  | change + environment + goal + Report contract     |
  +---------------------------------------------------+
                  |
                  v
  +---------------------------------------------------+
  | Pre-run preview                                   |
  | confirms missing/ready context before runtime     |
  +---------------------------------------------------+
                  |
                  v
  +---------------------------------------------------+
  | Start run through existing API                    |
  | then return to command center                     |
  +---------------------------------------------------+
```

## UI wireframes

ASCII wireframes live in [wireframes/](./wireframes/) so each target UI surface has its own file:

- [change-map.md](./wireframes/change-map.md) — command center to dogfood run setup
- [setup-form.md](./wireframes/setup-form.md) — required and optional setup fields
- [pre-run-preview.md](./wireframes/pre-run-preview.md) — confirmation before runtime starts
- [validation-states.md](./wireframes/validation-states.md) — missing environment, goal, and auth behavior

## Client boundary

The browser client gathers dogfood run intent and sends it through existing flow/run APIs.
It should not become a separate runtime orchestrator, secret store, or release-policy engine.

Auth hints are context for the run, not credentials the UI should expose broadly. If auth hints are marked sensitive, preview text should confirm they were provided without printing them.

## Data flow

1. The release owner opens dogfood run setup.
2. The client captures change context, integrated environment URL, dogfood goal, auth hints, Report questions, evidence requirements, and optional agent count.
3. The client validates required target URL and goal before starting runtime.
4. If the environment is marked private, the client requires auth or access hints before starting runtime.
5. The pre-run preview summarizes change, environment, mission, redacted context, Report questions, evidence requirements, and agent count.
6. The client creates a flow using the setup values and Report template.
7. The client starts a run for that flow.
8. The client returns to the command center so the run can be monitored.

## Non-goals

- automatic PR trigger ingestion
- automatic integrated-environment discovery
- persistent release coverage tracking
- multi-flow selection for one change
- backend-only dogfood state machine
- direct MCP calls from the browser client

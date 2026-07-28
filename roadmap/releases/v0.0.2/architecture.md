# v0.0.2 Architecture

## What changes from v0.0.1

- keep the review command center as the post-run landing surface
- replace the generic flow form with dogfooding-first run setup
- collect change context, integrated environment, flow goal, auth hints, Report questions, and evidence expectations before runtime starts
- add a pre-run dogfood preview step before the client creates the flow and starts the run
- keep the product API as the source of truth for flow creation and run start while making the client capture the dogfood inputs clearly

## ASCII change map

The wanted change is to turn setup from generic flow creation into a dogfood-ready system-change check.
The client should make our own release-confidence loop explicit: change context, environment, flow, evidence, Report, and review surface.

```text
Current client shape

  +------------------------------+
  | New flow form                |
  | target URL                   |
  | goal                         |
  | auth hint                    |
  | agent count                  |
  | Report template JSON         |
  | [Create flow + run agent]    |
  +------------------------------+

Wanted dogfood setup

  +------------------------------+        +------------------------------+
  | Dogfood change context       | -----> | Integrated environment       |
  | PR, branch, release          |        | preview/staging URL + auth   |
  | candidate, manual check      |        | readiness hints              |
  +------------------------------+        +------------------------------+
                  |                                      |
                  v                                      v
  +------------------------------+        +------------------------------+
  | Flow goal                    | -----> | Report + evidence contract   |
  | user journey in plain        |        | questions, screenshots,      |
  | language                     |        | logs, trace, artifacts       |
  +------------------------------+        +------------------------------+
                  |                                      |
                  v                                      v
  +---------------------------------------------------------------+
  | Pre-run dogfood preview                                      |
  | Change C will be checked against environment E.               |
  | Agent will execute flow F. Report must answer Q.              |
  | Evidence expected: screenshots, logs, trace, Report.          |
  | [Edit setup] [Start dogfood run]                              |
  +---------------------------------------------------------------+
                  |
                  v
  +---------------------------------------------------------------+
  | Review command center / Report and Evidence Bundle review     |
  +---------------------------------------------------------------+
```

## UI wireframes

ASCII wireframes live in [wireframes/](./wireframes/) so each target UI surface has its own file:

- [change-map.md](./wireframes/change-map.md) — generic setup to dogfood-ready setup
- [dogfood-setup.md](./wireframes/dogfood-setup.md) — required dogfood run setup
- [advanced-setup.md](./wireframes/advanced-setup.md) — optional dogfood constraints
- [pre-run-preview.md](./wireframes/pre-run-preview.md) — review step before starting

## Mermaid overview

```mermaid
flowchart TB
  Lead[QA lead or developer]

  subgraph Web[Browser client]
    Change[Change context<br/>PR, branch, release candidate, manual check]
    Env[Integrated environment<br/>URL + auth readiness]
    Goal[Flow goal<br/>target user journey]
    Contract[Report + evidence contract]
    Preview[Pre-run dogfood preview]
    Command[Review command center]
    Detail[Run detail]
  end

  subgraph APIBoundary[Existing product API boundary]
    Flows[Create flow]
    Runs[Start run]
  end

  Lead --> Change --> Env --> Goal --> Contract --> Preview
  Preview --> Flows --> Runs
  Runs --> Command
  Runs --> Detail
```

## Client boundary

The setup flow is a browser-client composition layer over the existing flow creation and run start APIs.
It captures dogfood intent clearly even if the first implementation stores some fields as existing flow metadata, auth hints, or Report template content.

The client should not pretend environment discovery or PR automation exists in this version.
Manual dogfood setup is acceptable when the client makes missing change context, environment URL, auth hints, Report questions, or evidence requirements visible before the run starts.

## Data flow

1. Capture change context or mark the run as a manual dogfood check.
2. Capture the integrated environment URL and fail fast when it is missing.
3. Capture the natural-language user journey goal.
4. Capture auth/environment hints and redact sensitive preview text.
5. Capture Report questions and evidence requirements.
6. Build a dogfood preview from local form state.
7. Create the flow through the existing API.
8. Start the run and navigate to the review command center or selected run detail route.

## Non-goals

- coupling client versions to product or system roadmap versions
- automatic PR trigger setup
- automatic integrated environment discovery
- multiple flows per change
- backend draft-flow storage
- generic test-case management
- secret storage UX beyond safe hint entry and preview redaction
- changing the run lifecycle

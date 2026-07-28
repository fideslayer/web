# v0.0.3 Architecture

## What changes from v0.0.2

- keep dogfooding setup as the way runs are created
- add a dogfood result layer above the existing run detail evidence sections
- derive release-decision readiness from existing run, evidence, artifact, trace, comparison, and review fields
- make blocked or missing results explicit instead of empty
- keep the product API as the source of truth for run evidence and review decisions

## ASCII change map

The wanted change is to turn run detail from evidence inspection into a dogfood release-decision surface.
The client should still show all details, but the top of the page must answer whether this product change has a trustworthy Report and enough evidence to release.

```text
Current result shape

  +---------------------------------------------------+
  | Run detail                                        |
  | status, confidence, agent report                  |
  | artifacts, trace, timeline, logs                  |
  | human review controls                             |
  +---------------------------------------------------+

Wanted dogfood result shape

  +---------------------------------------------------+
  | Dogfood result header                             |
  | change context + environment + goal + status      |
  +---------------------------------------------------+
                  |
                  v
  +--------------------------+  +----------------------+
  | Release decision panel   |  | Report answers       |
  | Can we release?          |  | matched to setup     |
  | pass/block/exception     |  | questions            |
  +--------------------------+  +----------------------+
                  |                         |
                  v                         v
  +--------------------------+  +----------------------+
  | Evidence Bundle checklist|  | Blocked/retry reason |
  | screenshots, logs, trace |  | no Report, auth, env |
  | Report, artifacts        |  | runtime, timeout     |
  +--------------------------+  +----------------------+
                  |
                  v
  +---------------------------------------------------+
  | Existing detailed evidence sections stay below    |
  +---------------------------------------------------+
```

## UI wireframes

ASCII wireframes live in [wireframes/](./wireframes/) so each target UI surface has its own file:

- [change-map.md](./wireframes/change-map.md) — run detail to dogfood result surface
- [result-overview.md](./wireframes/result-overview.md) — dogfood result header and summary
- [release-decision-panel.md](./wireframes/release-decision-panel.md) — release decision action surface
- [blocked-result.md](./wireframes/blocked-result.md) — no Report or blocked run state
- [evidence-checklist.md](./wireframes/evidence-checklist.md) — Evidence Bundle readiness

## Mermaid overview

```mermaid
flowchart TB
  Lead[QA lead]

  subgraph Web[Browser client]
    Command[Review command center]
    Header[Dogfood result header]
    Decision[Release decision panel]
    Answers[Report answers]
    Checklist[Evidence Bundle checklist]
    Blocked[Blocked or retry state]
    Detail[Existing detail sections]
  end

  subgraph APIBoundary[Existing product API boundary]
    Evidence[Run evidence endpoint]
    Review[Review decision API]
  end

  Command --> Header
  Header --> Decision
  Header --> Answers
  Header --> Checklist
  Header --> Blocked
  Header --> Detail
  Evidence --> Header
  Evidence --> Answers
  Evidence --> Checklist
  Evidence --> Blocked
  Decision --> Review
  Lead --> Decision
```

## Client boundary

The dogfood result surface is a browser-client interpretation layer over existing run evidence.
It should not create a second source of truth for run status, Report contents, Evidence Bundle artifacts, or review decisions.

When a backend field is missing, the client should show a degraded or unknown state rather than fabricating release readiness.
No Report, missing evidence, missing trace, runtime failure, and missing auth context are all valid dogfood outcomes that must be visible.

## Data flow

1. Load the run and evidence for the selected dogfood run.
2. Derive dogfood result state from run status, Report presence, artifact summary, trace status, comparison, parent review, and human review fields.
3. Render the result header before detailed evidence sections.
4. Render Report answers against configured dogfood Report questions when available.
5. Render required evidence readiness and missing-evidence reasons.
6. Render release-decision actions and retry guidance.
7. Persist human review decisions through the existing review API.
8. Refresh the command center attention state after review or retry actions.

## Non-goals

- automatic PR comment posting
- organization approval policy
- multi-flow summaries for one change
- new backend orchestration hidden from the UI
- treating no Report as a neutral empty state
- replacing detailed evidence sections
- direct MCP calls from the browser client

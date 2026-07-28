# v0.0.1 Architecture

## What changes in the client

- add a client-side review command center above the existing run list and run detail views
- derive attention state from existing API evidence instead of introducing a separate review workflow store
- keep the run detail page as the evidence drill-down surface
- keep the product API as the source of truth for flows, runs, evidence, and review decisions

## ASCII change map

The wanted change is to turn the client from a mostly chronological run browser into a QA-lead command center.
The UI should answer "what needs my attention now?" before asking the user to open individual run details.

```text
Current client shape

  +-------------------+       +-----------------------------+
  | Flow/run sidebar  | ----> | Run detail                  |
  | chronological     |       | report + trace + artifacts  |
  +-------------------+       +-----------------------------+

Wanted client shape

  +-------------------+       +---------------------------------------+
  | Flow/run data     | ----> | Review command center                 |
  | from product API  |       | derives attention from existing data   |
  +-------------------+       +-------------------+-------------------+
                                      |           |
                                      v           v
                          +----------------+  +----------------------+
                          | Review queues  |  | Existing run detail  |
                          | grouped by     |  | full evidence drill- |
                          | next action    |  | down stays canonical |
                          +----------------+  +----------------------+
```

## UI wireframes

ASCII wireframes live in [wireframes/](./wireframes/) so each target UI surface has its own file:

- [change-map.md](./wireframes/change-map.md) — current client shape to wanted client shape
- [command-center.md](./wireframes/command-center.md) — full review command center layout
- [run-triage-card.md](./wireframes/run-triage-card.md) — reusable compact run card layout

## Mermaid overview

```mermaid
flowchart TB
  Lead[QA lead]

  subgraph Web[Browser client]
    Command[Review command center]
    Queue[Attention queues<br/>monitoring, investigation, ready, reviewed]
    Cards[Run cards<br/>status, verdict, evidence readiness]
    Detail[Run detail<br/>Report, timeline, traces, artifacts, logs]
    Review[Human review action]
  end

  subgraph APIBoundary[Existing product API boundary]
    API[Product API]
    Evidence[Evidence endpoint]
    Decisions[Review decisions]
  end

  Lead --> Command --> Queue --> Cards
  Cards --> Detail
  Cards --> Review
  Detail --> Review
  Command --> API
  Detail --> Evidence
  Review --> API --> Decisions
```

## Client boundary

The command center is a browser-client composition layer.
It reads flows, runs, and per-run evidence through the existing product API and derives display-only attention state for prioritization.
It should not create new server-side state for queue membership in this client version.

The existing run detail page remains the canonical client surface for the full Report, Run Timeline, Evidence Bundle artifacts, trace status, comparison details, parallel agent review, logs, and human review note.
The command center links into that page and only repeats compact summary fields needed for triage.

## Data flow

1. Load flows and runs for the sidebar and command center.
2. For visible runs, load enough evidence summaries to show comparison verdict, trace availability, artifact readiness, and parent review status.
3. Derive one client attention state per run.
4. Sort investigation and not-yet-reviewed work ahead of clean or archived work.
5. Record review decisions through the existing review API and refresh affected summaries.

## Non-goals

- coupling client versions to product/system roadmap versions
- server-side queue state
- separate dashboard database tables
- generic analytics charts
- organization or team assignment routing
- long-term notification rules
- replacing detailed evidence views with one summary card
- direct MCP calls from the browser client

# v0.0.4 Architecture

## What changes from v0.0.3

- keep v0.0.3 as the review surface for one selected dogfood run
- add a change coverage layer above runs so the client can show whether meaningful product changes have current evidence
- reuse setup and result surfaces for start, retry, and open-result actions
- derive coverage from existing change context, environment, flow, run, evidence, and review fields where possible
- show missing environment, stale Report, and missing flow-goal states as first-class dogfooding outcomes

## Mermaid overview

```mermaid
flowchart TB
  Lead[Release owner]

  subgraph Web[Browser client]
    Board[Dogfood change<br/>coverage board]
    Summary[Release coverage<br/>summary]
    Change[Change detail<br/>drawer]
    Setup[Dogfood run<br/>setup]
    Result[Dogfood result<br/>surface]
  end

  subgraph API[Existing product API boundary]
    Changes[Change context<br/>and run index]
    Env[Environment<br/>resolution fields]
    Runs[Run and evidence<br/>endpoints]
    Review[Review decision<br/>API]
  end

  Lead --> Board
  Changes --> Board
  Env --> Board
  Runs --> Board
  Review --> Board
  Board --> Summary
  Board --> Change
  Change --> Setup
  Change --> Result
  Setup --> Runs
  Result --> Review
```

## ASCII change map

The wanted change is to move from reviewing runs one by one to tracking whether every release-relevant change has current dogfood evidence.

```text
Current client shape after v0.0.3

  +---------------------------------------------------+
  | Command center                                    |
  | run cards needing attention                       |
  +---------------------------------------------------+
                         |
                         v
  +---------------------------------------------------+
  | Dogfood result surface for one run                |
  | Report + Evidence Bundle + release decision       |
  +---------------------------------------------------+

Wanted v0.0.4 shape

  +---------------------------------------------------+
  | Dogfood change coverage                           |
  | change rows + coverage states + latest run        |
  +---------------------------------------------------+
        | needs run / stale / blocked / ready / accepted
        v
  +--------------------------+  +----------------------+
  | Change detail drawer     |  | Release coverage     |
  | context, env, flow, run  |  | summary counts       |
  +--------------------------+  +----------------------+
        |
        +--> start or retry with preserved context
        |
        +--> open v0.0.3 result surface
```

## UI wireframes

ASCII wireframes live in [wireframes/](./wireframes/) so each target UI surface has its own file:

- [change-map.md](./wireframes/change-map.md) — run review to change coverage
- [coverage-board.md](./wireframes/coverage-board.md) — dogfood change coverage board
- [change-detail-drawer.md](./wireframes/change-detail-drawer.md) — per-change context, environment, flow, and latest run
- [blocked-coverage.md](./wireframes/blocked-coverage.md) — missing environment, missing auth, stale Report, and no-run states

## Client boundary

The browser client should not become the durable source of truth for change coverage.
It should read change context, run links, environment resolution, evidence status, and human review decisions from the product API and derive a display state.

If the API cannot yet provide a structured change list, the first implementation can project coverage from known runs and manually created change contexts, but the UI must still present the model as change-first rather than run-first.

## Data flow

1. Load release-relevant change contexts from the product API or the existing run index projection.
2. For each change, load the latest linked dogfood run, environment summary, flow goal, evidence freshness, and human review decision.
3. Derive the coverage state without fabricating readiness when fields are missing.
4. Render the release coverage summary before the per-change rows.
5. Render each change row with start, retry, or open-result actions.
6. Preserve change context, environment, flow goal, Report questions, and evidence requirements when starting or retrying a run.
7. Open the v0.0.3 result surface for the latest run when evidence exists.
8. Refresh coverage after a run starts, completes, fails, or receives a human decision.

## Non-goals

- automatic release approval
- canonical release-management policy
- multi-repository governance
- full GitHub automation
- multiple-flow fanout for one change
- replacing run detail evidence sections
- direct MCP calls from the browser client

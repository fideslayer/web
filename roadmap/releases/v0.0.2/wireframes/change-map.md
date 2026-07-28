# Change Map Wireframe

This wireframe shows the intended client change for v0.0.2.
The client moves from a raw flow form to a dogfood-ready setup path for meaningful product changes.

```text
Current setup

  +------------------------------------------+
  | New flow                                 |
  |                                          |
  | Name (optional)              [________]  |
  | Target URL                   [________]  |
  | Goal                         [________]  |
  | Auth hint                    [________]  |
  | Agent count                  [__]        |
  | Report template JSON         [________]  |
  |                                          |
  | [Create flow + run agent]                |
  +------------------------------------------+

Wanted dogfood setup

  +------------------------------------------+
  | Step 1: What changed?                    |
  | PR, branch, release candidate, or        |
  | manual system check                      |
  | [Continue]                               |
  +------------------------------------------+
                   |
                   v
  +------------------------------------------+
  | Step 2: Where can the agent test it?     |
  | Integrated environment URL + auth hints  |
  | [Continue]                               |
  +------------------------------------------+
                   |
                   v
  +------------------------------------------+
  | Step 3: What should the agent prove?     |
  | Natural-language goal + Report questions |
  | + evidence requirements                  |
  | [Continue]                               |
  +------------------------------------------+
                   |
                   v
  +------------------------------------------+
  | Step 4: Dogfood preview                  |
  | Change C, environment E, flow F,         |
  | Report questions Q, evidence Z           |
  | [Edit setup] [Start dogfood run]         |
  +------------------------------------------+
```

## Implementation notes

- Treat the manual path as the first dogfood entry point.
- Do not require a PR-only shape.
- Fail fast when the integrated environment URL is missing.
- Use the preview to catch missing release-confidence context before runtime starts.

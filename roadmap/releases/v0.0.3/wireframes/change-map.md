# Change Map Wireframe

This wireframe shows the intended client change for v0.0.3.
The client moves from raw run inspection to a dogfood result surface that answers release readiness first.

```text
Current run detail

  +------------------------------------------+
  | Run detail                               |
  | status + confidence                      |
  | Report text                              |
  | comparison                               |
  | artifacts                                |
  | trace                                    |
  | logs                                     |
  | human review controls                    |
  +------------------------------------------+

Wanted dogfood result

  +------------------------------------------+
  | Dogfood result overview                  |
  | change + environment + goal + status     |
  +------------------------------------------+
                   |
                   v
  +------------------------+ +---------------+
  | Can we release?        | | Report answers|
  | pass/block/exception   | | by question   |
  | retry when needed      | | from setup    |
  +------------------------+ +---------------+
                   |                 |
                   v                 v
  +------------------------+ +---------------+
  | Evidence checklist     | | Blocked state |
  | screenshots/logs/trace | | no Report,    |
  | Report/artifacts       | | auth/env/run  |
  +------------------------+ +---------------+
                   |
                   v
  +------------------------------------------+
  | Existing detailed evidence sections      |
  +------------------------------------------+
```

## Implementation notes

- Put dogfood release-readiness answers above raw detail sections.
- Treat missing Report or missing evidence as explicit outcomes.
- Keep existing evidence sections for drill-down.

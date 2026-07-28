# Change Map Wireframe

This wireframe shows the intended client change.
The client moves from a chronological run browser to a QA-lead command center that prioritizes attention before detail.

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

## Implementation notes

- Keep the run detail page as the full evidence surface.
- Add the command center as the default triage surface.
- Do not add new server-side queue state for this client release.

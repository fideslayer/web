# Change Map

```text
Before v0.0.4

  QA lead opens command center
            |
            v
  Chooses a run that needs attention
            |
            v
  Reviews Report and Evidence Bundle

After v0.0.4

  Release owner opens dogfood coverage
            |
            v
  Sees each meaningful product change
            |
            +--> needs run: start with preserved context
            |
            +--> blocked: resolve environment/auth/runtime gap
            |
            +--> stale: retry against current context
            |
            +--> ready: open Report and decide
            |
            +--> accepted: release evidence is recorded
```

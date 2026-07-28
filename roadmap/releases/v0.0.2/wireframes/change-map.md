# Change Map

```text
Before v0.0.2

  QA lead opens command center
            |
            v
  Existing runs are visible for triage

After v0.0.2

  Release owner opens dogfood run setup
            |
            v
  Provides target URL + goal
            |
            +--> optional change context
            +--> optional auth/environment hints
            +--> optional Report questions
            +--> optional evidence requirements
            |
            v
  Confirms pre-run preview
            |
            v
  Starts run and returns to command center
```

# Blocked Coverage States

```text
+----------------------------------------------------------------------------+
| Blocked changes                                                             |
+----------------------------------------------------------------------------+
| Change                       | Blocker             | What the UI should say  |
|------------------------------+---------------------+--------------------------|
| Email-dependent onboarding   | Missing auth        | Add auth context before  |
|                              |                     | starting this flow.      |
| Preview deploy smoke check   | Missing environment | No integrated URL is     |
|                              |                     | resolved for this change.|
| Evidence bundle trace links  | Stale Report        | Latest Report predates   |
|                              |                     | the current change.      |
| Landing page copy update     | No run              | Start a dogfood run to   |
|                              |                     | produce release evidence.|
+----------------------------------------------------------------------------+
| Blockers are release-confidence outcomes, not empty states.                  |
+----------------------------------------------------------------------------+
```

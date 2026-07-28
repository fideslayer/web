# Change Detail Drawer

```text
+---------------------------------------------------------------+
| Change: Evidence bundle trace links                           |
| Coverage: Stale Report                                        |
+---------------------------------------------------------------+
| Context                                                       |
| - Source: release candidate                                   |
| - Branch pair: main...dogfood-evidence-links                  |
| - Updated after latest Report: yes                            |
|                                                               |
| Integrated environment                                        |
| - URL: https://preview.example.test                           |
| - Family: preview                                             |
| - Auth: release-owner session available                       |
|                                                               |
| Flow goal                                                     |
| - Target URL: /runs/startup-run-19                            |
| - Goal: verify trace links open from the Evidence Bundle       |
| - Report questions:                                           |
|   1. Do trace links resolve?                                  |
|   2. Is missing evidence explained?                           |
|                                                               |
| Latest dogfood run                                            |
| - Run: startup-run-19                                         |
| - Report: stale for current change                            |
| - Evidence Bundle: screenshots, logs, trace link              |
|                                                               |
| [Retry with this context] [Open stale result] [Close]          |
+---------------------------------------------------------------+
```

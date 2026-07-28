# Evidence Bundle Checklist Wireframe

This checklist makes dogfood evidence readiness visible before raw artifact links.

```text
+--------------------------------------------------------------------------------+
| Evidence Bundle readiness                                                       |
+--------------------------------------------------------------------------------+
| Required evidence                                                               |
|                                                                                |
| [x] Final Report                                                               |
|     Answered 3/3 configured Report questions                                    |
|                                                                                |
| [x] Screenshots                                                                |
|     4 screenshots captured                                                      |
|                                                                                |
| [x] Logs                                                                       |
|     Runtime and browser logs available                                          |
|                                                                                |
| [!] Browser trace                                                              |
|     Trace link missing: Playwright trace upload failed after run completion      |
|                                                                                |
| [x] Comparison                                                                 |
|     Compared against latest matching baseline                                   |
|                                                                                |
| Release readiness                                                              |
| Evidence incomplete. Release requires retry or exception note.                   |
|                                                                                |
| [Open artifacts] [Open logs] [Retry dogfood run] [Accept exception]             |
+--------------------------------------------------------------------------------+
```

## Expected behavior

- Required evidence appears as a checklist, not only as raw artifact links.
- Missing evidence includes a reason when available.
- Release readiness reflects missing required evidence.
- Raw artifact links remain available below this summary.

# Advanced Setup Wireframe

This is the optional expanded dogfood setup surface for v0.0.2.

```text
+--------------------------------------------------------------------------------+
| Advanced dogfood context                                                       |
| Add the context needed for a trustworthy release-confidence Report.             |
+--------------------------------------------------------------------------------+
|                                                                                |
| Auth or environment hints                                                       |
| +----------------------------------------------------------------------------+ |
| | Use the seeded QA account. 2FA is disabled in staging.                      | |
| +----------------------------------------------------------------------------+ |
| [x] Treat hints as sensitive in preview                                        |
|                                                                                |
| Environment readiness                                                           |
| +----------------------------------------------------------------------------+ |
| | Frontend and backend preview are both deployed from today's release branch. | |
| +----------------------------------------------------------------------------+ |
|                                                                                |
| Report questions                                                               |
| +----------------------------------------------------------------------------+ |
| | 1. Can the user reach payment?                                              | |
| | 2. Were prices and taxes displayed?                                         | |
| | 3. What blocked completion, if anything?                                    | |
| +----------------------------------------------------------------------------+ |
|                                                                                |
| Evidence requirements                                                          |
| [x] Screenshots   [x] Browser trace   [x] Logs   [x] Final Report             |
|                                                                                |
| Review surface                                                                 |
| (x) Product command center                                                     |
| ( ) GitHub status or comment                                                   |
| ( ) Other notification                                                         |
|                                                                                |
| [Back]                                                   [Preview run]         |
+--------------------------------------------------------------------------------+
```

## Expected behavior

- The reviewer can skip advanced fields only when the run can still produce a useful manual dogfood Report.
- Sensitive hints are redacted in the preview.
- Report questions can be entered without raw JSON in the primary UI.
- Evidence requirements are visible because dogfooding depends on review-visible proof.
- GitHub or notification surfaces can be shown as future options without blocking the manual path.

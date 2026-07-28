# Release Decision Panel Wireframe

This panel captures the human release decision for the dogfood result.

```text
+--------------------------------------------------------------------------------+
| Can we release this change?                                                     |
+--------------------------------------------------------------------------------+
| Result state: READY FOR DECISION                                                |
|                                                                                |
| Report: answered all configured questions                                       |
| Evidence: complete                                                              |
| Blocking issues: none detected                                                  |
|                                                                                |
| Decision                                                                       |
| ( ) Release / pass                                                              |
| ( ) Block release                                                               |
| ( ) Exception accepted                                                          |
|                                                                                |
| Note                                                                           |
| +----------------------------------------------------------------------------+ |
| |                                                                            | |
| +----------------------------------------------------------------------------+ |
| Required for block or exception.                                               |
|                                                                                |
| [Submit decision]                                      [Retry dogfood run]      |
+--------------------------------------------------------------------------------+
```

## Expected behavior

- Pass can be submitted without a note when evidence is complete.
- Block and exception require a note.
- Retry is visible when the result is blocked, failed, timed out, or evidence-incomplete.
- Submission writes through the existing review API.

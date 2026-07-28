# Blocked Result Wireframe

This surface makes no Report or blocked execution visible as a dogfood outcome.

```text
+--------------------------------------------------------------------------------+
| Dogfood result                                                                 |
| Status: BLOCKED BEFORE REPORT                                                  |
+--------------------------------------------------------------------------------+
| Change                                                                         |
| Pull request #128: checkout review surface                                      |
|                                                                                |
| Integrated environment                                                          |
| https://preview-128.example.com                                                 |
|                                                                                |
| What happened                                                                  |
| The run did not produce a Report.                                               |
|                                                                                |
| Blocked reason                                                                 |
| Missing auth context for a private preview.                                     |
|                                                                                |
| What the reviewer can do                                                       |
| 1. Add or correct auth/environment hints.                                       |
| 2. Retry this dogfood run.                                                      |
| 3. Block release if the environment cannot be tested.                           |
|                                                                                |
| [Edit setup] [Retry dogfood run] [Block release]                                |
+--------------------------------------------------------------------------------+
```

## State variants

```text
Runtime failed
- Report: missing
- Reason: agent container exited before final Report
- Next action: retry or inspect logs

Timed out
- Report: missing or partial
- Reason: run exceeded timeout
- Next action: retry with corrected goal or block if repeatable

Evidence incomplete
- Report: present
- Reason: trace or screenshots missing
- Next action: retry if evidence is required, or exception with note
```

## Expected behavior

- No Report is never shown as a neutral empty state.
- The blocked reason is visible above logs.
- Retry guidance is tied to the reason.
- Block release is available when the missing result itself blocks confidence.

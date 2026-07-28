# Run Triage Card Wireframe

This wireframe defines the reusable compact card used inside command-center groups.

```text
+-----------------------------------------------+
| STATUS  Flow name / run short id              |
|                                               |
| Confidence: 0.83      Agent score: 0.79       |
| Comparison: unchanged | Trace: available      |
| Evidence: Report ready, Bundle ready          |
| Review: no human decision yet                 |
|                                               |
| Why it is here: ready for review              |
| [Open detail] [Approve] [Mark exception]      |
+-----------------------------------------------+
```

## State variants

```text
Investigation card
+-----------------------------------------------+
| BLOCKED Checkout #42                          |
| Agent score: 0.12 | Comparison: regressed     |
| Evidence: Bundle partial | Trace: unavailable |
| Why it is here: blocked + missing trace       |
| [Open detail] [Investigate] [Mark exception]  |
+-----------------------------------------------+

Monitoring card
+-----------------------------------------------+
| RUNNING Billing #44                           |
| Runtime: active | Stop: available             |
| Evidence: waiting for Report                  |
| Why it is here: run is still in progress      |
| [Open detail] [Stop]                          |
+-----------------------------------------------+
```

## Required fields

- run status
- flow name or fallback run id
- confidence or agent score when available
- comparison verdict when evidence is loaded
- trace and Evidence Bundle readiness when evidence is loaded
- current human review state
- short reason for group placement
- open-detail action
- allowed next action for that state

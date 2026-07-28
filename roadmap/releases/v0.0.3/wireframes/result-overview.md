# Dogfood Result Overview Wireframe

This is the top result surface for a selected dogfood run.

```text
+--------------------------------------------------------------------------------+
| Dogfood result                                                                 |
| Status: READY FOR DECISION                         Report: 2026-07-28 14:32    |
+--------------------------------------------------------------------------------+
| Change                                                                         |
| Manual system check: checkout review surface before release                     |
|                                                                                |
| Integrated environment                                                          |
| https://staging.example.com/checkout                                            |
|                                                                                |
| Dogfood goal                                                                   |
| Sign in, add an item to the cart, and reach the payment step.                   |
|                                                                                |
| Summary                                                                        |
| Report answered 3/3 questions. Evidence Bundle is complete.                     |
| Comparison: unchanged from latest baseline. Trace is available.                 |
|                                                                                |
| [Open evidence drill-down] [Back to command center]                             |
+--------------------------------------------------------------------------------+
```

## Expected behavior

- The header appears before detailed evidence sections.
- The release-relevant status is visible without reading logs.
- Change context, environment, and goal are grouped together so the reviewer knows what was actually checked.
- Missing data appears as degraded or unknown, not as blank space.

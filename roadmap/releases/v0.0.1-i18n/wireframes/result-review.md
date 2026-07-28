# Wireframe: localized result review

```text
┌──────────────────────────────────────────────────────────────┐
│ Dogfood result                                      Ready ✓   │
│ Can this product change release?                            │
│                                                              │
│ Change                  dynamic change context               │
│ Integrated environment  https://staging.example.com           │
│ Dogfood goal            dynamic flow goal                    │
│ Report time             2026-07-29T10:15:00Z                 │
│                                                              │
│ Localized summary and retry guidance                         │
│                                                              │
│ Report answers                                               │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ Dynamic agent answer content remains as generated.       │ │
│ └──────────────────────────────────────────────────────────┘ │
│                                                              │
│ Evidence Bundle readiness                                   │
│ [✓] Trace captured        [✓] Artifact manifest ready        │
│ [✓] Runtime snapshot      [✓] Report answers present         │
│                                                              │
│ Release decision                                             │
│ [ Go ] [ No-Go ] [ Needs more evidence ]                     │
└──────────────────────────────────────────────────────────────┘
```

The decision labels localize, but the stored decision values and review contract remain unchanged.

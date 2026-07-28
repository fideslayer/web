# Wireframe: localized dogfood setup

```text
┌──────────────────────────────────────────────────────────────┐
│ Dogfood setup                                                │
│ Start a release-confidence run                               │
│ Capture the change, environment, goal, Report questions,     │
│ and evidence expectations before runtime starts.             │
│                                                              │
│ [Change context]        [Integrated environment]             │
│ Product change          Target URL                           │
│ ┌───────────────────┐  ┌──────────────────────────────────┐ │
│ │ ...localized...   │  │ https://staging.example.com       │ │
│ └───────────────────┘  └──────────────────────────────────┘ │
│                                                              │
│ [Flow goal]             [Report questions]                   │
│ ┌───────────────────┐  ┌──────────────────────────────────┐ │
│ │ ...localized...   │  │ ...localized prompts...          │ │
│ └───────────────────┘  └──────────────────────────────────┘ │
│                                                              │
│ Preview                                                      │
│ • Change: dynamic user input remains unchanged               │
│ • Evidence: localized static labels                          │
│                                                              │
│                         [ Start dogfood run ]                │
└──────────────────────────────────────────────────────────────┘
```

Only client-owned labels and helper copy are translated. User-entered goal text and runtime data stay unchanged.

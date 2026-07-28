# Wireframe: language switcher

```text
┌────────────────────────────────────┐
│ Flow Check                         │
│ one flow → one run → one review    │
│                                    │
│ Language                           │
│ [ English ▾ ]                      │
│                                    │
│ + New flow                         │
│                                    │
│ Runs                               │
│ • Checkout dogfood                 │
│ • Billing smoke                    │
└────────────────────────────────────┘
```

The switcher lives in persistent client chrome so setup and review surfaces share the same selected locale.

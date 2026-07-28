# Dogfood Setup Wireframe

This is the required dogfood run setup surface for v0.0.2.

```text
+--------------------------------------------------------------------------------+
| New dogfood run                                                                |
| Create an end-to-end QA Report for a meaningful product change.                 |
+--------------------------------------------------------------------------------+
|                                                                                |
| What changed?                                                                  |
| ( ) Pull request                                                               |
| ( ) Branch                                                                     |
| ( ) Release candidate                                                          |
| (x) Manual system check                                                        |
| +----------------------------------------------------------------------------+ |
| | Validate the new checkout review surface before release.                    | |
| +----------------------------------------------------------------------------+ |
|                                                                                |
| Integrated environment URL *                                                    |
| +----------------------------------------------------------------------------+ |
| | https://staging.example.com/checkout                                       | |
| +----------------------------------------------------------------------------+ |
|                                                                                |
| Dogfood goal *                                                                 |
| +----------------------------------------------------------------------------+ |
| | Sign in, add an item to the cart, and reach the payment step.              | |
| +----------------------------------------------------------------------------+ |
|                                                                                |
| [Advanced dogfood context]                             [Cancel] [Preview run]  |
+--------------------------------------------------------------------------------+
```

## Expected behavior

- Integrated environment URL and dogfood goal are required.
- Change context is visible even when the user chooses a manual system check.
- The page copy makes the goal dogfooding and release confidence, not generic test creation.
- Preview is available once required fields are valid.

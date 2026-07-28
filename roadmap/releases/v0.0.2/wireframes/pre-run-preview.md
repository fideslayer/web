# Pre-run Preview Wireframe

This is the confirmation step before the client creates the flow and starts the first dogfood run.

```text
+--------------------------------------------------------------------------------+
| Preview dogfood run                                                            |
| Confirm this run can produce a useful release-confidence Report.                |
+--------------------------------------------------------------------------------+
|                                                                                |
| Change                                                                         |
| Manual system check: validate checkout review surface before release            |
|                                                                                |
| Integrated environment                                                          |
| https://staging.example.com/checkout                                            |
| Environment readiness: frontend and backend previews are deployed               |
|                                                                                |
| Agent mission                                                                  |
| Sign in, add an item to the cart, and reach the payment step.                   |
|                                                                                |
| Context                                                                        |
| Auth/environment hints: sensitive hints provided, hidden in preview             |
|                                                                                |
| Report must answer                                                             |
| 1. Can the user reach payment?                                                  |
| 2. Were prices and taxes displayed?                                             |
| 3. What blocked completion, if anything?                                        |
|                                                                                |
| Evidence expected                                                              |
| Screenshots, browser trace, logs, final Report                                  |
|                                                                                |
| Review surface                                                                 |
| Product command center                                                          |
|                                                                                |
| [Edit change] [Edit environment] [Edit Report contract] [Start dogfood run]     |
+--------------------------------------------------------------------------------+
```

## Expected behavior

- The preview translates setup fields into a dogfood run contract.
- Missing environment URL blocks the start action.
- Sensitive hints are summarized instead of printed in full.
- Start run creates the flow first, then starts the first run.
- If flow creation succeeds but run start fails, the client clearly says the flow was saved but the run did not start.

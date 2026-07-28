# Setup Form

```text
+----------------------------------------------------------------------------+
| Start dogfood run                                                          |
+----------------------------------------------------------------------------+
| 1. Change context                                                           |
| [Manual system check v]                                                     |
| Reference: [PR #35, branch name, RC tag                                  ] |
| Summary:   [Short summary of the product change or manual check          ] |
+----------------------------------------------------------------------------+
| 2. Integrated environment                                                   |
| Preview or staging URL: [https://preview.example.test                    ] |
| [ ] Private environment or logged-in flow                                   |
| Auth/environment hints: [where access is available, not raw tokens        ] |
| [x] Redact auth hints in preview                                            |
+----------------------------------------------------------------------------+
| 3. Agent mission                                                            |
| Goal: [Create a scheduled run, pause it, and confirm evidence still loads ] |
| Agent count: [2]                                                            |
+----------------------------------------------------------------------------+
| 4. Report contract                                                          |
| Report questions:                                                           |
| [Does the changed workflow work end to end?                               ] |
| Evidence expected:                                                          |
| [Screenshot of the key state                                               ] |
| [Run timeline                                                              ] |
| [Final Report                                                              ] |
+----------------------------------------------------------------------------+
```

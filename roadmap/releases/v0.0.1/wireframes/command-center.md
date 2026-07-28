# Review Command Center Wireframe

This is the wanted default client landing UI for v0.0.1.

```text
+--------------------------------------------------------------------------------+
| Flow Check                                      [+ New flow]  Filter: [_______] |
| one flow -> one run -> one evidence bundle -> one review                       |
+--------------------------------------------------------------------------------+
| ATTENTION                                                                      |
|                                                                                |
| Needs investigation                                                             |
| +-----------------------------+ +-----------------------------+                 |
| | BLOCKED  Checkout #42       | | DEGRADED Signup #39         |                 |
| | Agent score: 0.12           | | Trace missing               |                 |
| | Regression vs baseline      | | Evidence Bundle partial     |                 |
| | [Open detail] [Block]       | | [Open detail] [Investigate] |                 |
| +-----------------------------+ +-----------------------------+                 |
|                                                                                |
| Monitoring                                                                      |
| +-----------------------------+                                                  |
| | RUNNING Billing #44         |  Runtime active | stop available               |
| | [Open detail] [Stop]        |                                                  |
| +-----------------------------+                                                  |
|                                                                                |
| Ready for review                                                                |
| +-----------------------------+                                                  |
| | PASS Search #41             |  Report ready | artifacts ready | trace linked |
| | [Open detail] [Approve]     |                                                  |
| +-----------------------------+                                                  |
+--------------------------------------------------------------------------------+
| Reviewed / archived                                                             |
| [Show reviewed] [Show archived]                                                 |
+--------------------------------------------------------------------------------+
```

## Expected behavior

- Needs investigation appears first.
- Monitoring shows currently running work and stop availability.
- Ready for review shows completed runs without a human decision.
- Reviewed and archived groups stay collapsed unless the reviewer asks for them.
- Each card links to the existing run detail route.

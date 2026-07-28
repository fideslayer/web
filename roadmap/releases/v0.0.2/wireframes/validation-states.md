# Validation States

```text
+----------------------------------------------------------------------------+
| Setup blocker                   | UI behavior                               |
|---------------------------------+-------------------------------------------|
| Missing integrated environment  | Show: Integrated environment URL required |
| Missing dogfood goal            | Show: Dogfood flow goal required          |
| Private environment, no auth    | Show: Private environments need auth or   |
|                                 | access hints before the run starts        |
| Agent count outside 1-3         | Show: Agent count must be 1-3             |
| API create/start failure        | Keep setup values and show API error      |
+----------------------------------------------------------------------------+
| Validation happens before runtime starts so dogfood failures are explicit.  |
+----------------------------------------------------------------------------+
```

# v0.0.2

Goal:

Make the client start dogfood-ready runs by capturing the minimum context the agent and reviewer need before runtime starts.

## Files

- [product.md](./product.md) — what gets added to the client
- [architecture.md](./architecture.md) — the client flow and integration boundary
- [engineering.md](./engineering.md) — implementation delta
- [wireframes/](./wireframes/) — ASCII wireframes, one file per UI surface
- [FAQ.md](./FAQ.md) — common questions
- [open-questions.md](./open-questions.md) — unresolved questions

## Why this version exists

v0.0.1 gives the QA lead a command center for runs needing attention.
v0.0.2 adds the missing pre-run dogfooding step: before an agent starts, the release owner must provide or confirm change context, integrated environment, flow goal, auth/environment hints, Report questions, and evidence requirements.

This version keeps setup minimal: target URL plus natural-language goal are required; everything else improves the Report contract without turning the flow into a heavy test-management form.
